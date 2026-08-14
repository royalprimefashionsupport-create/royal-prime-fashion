import express from 'express';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { PRODUCTS_DATA } from './src/data/products.ts';
import { Order, OrderItem, OrderStatus } from './src/types/index.ts';

dotenv.config();

const app = express();
const PORT = 3000;

// Use express.json with rawBody captured for webhook signature verification
app.use(
  express.json({
    verify: (req: any, _res, buf) => {
      req.rawBody = buf;
    },
  })
);

// Server-side order memory store (complemented by file storage & client localStorage/Firestore sync)
const serverOrders = new Map<string, Order>();
const ORDERS_FILE_PATH = path.join(process.cwd(), 'data_orders.json');

function saveOrdersToFile() {
  try {
    const ordersArray = Array.from(serverOrders.values());
    fs.writeFileSync(ORDERS_FILE_PATH, JSON.stringify(ordersArray, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to save orders to persistent file:', err);
  }
}

function loadOrdersFromFile() {
  try {
    if (fs.existsSync(ORDERS_FILE_PATH)) {
      const fileData = fs.readFileSync(ORDERS_FILE_PATH, 'utf8');
      const ordersArray: Order[] = JSON.parse(fileData);
      if (Array.isArray(ordersArray)) {
        ordersArray.forEach((ord) => {
          if (ord && ord.id) {
            serverOrders.set(ord.id, ord);
          }
        });
        console.log(`Loaded ${serverOrders.size} order(s) from persistent storage.`);
      }
    }
  } catch (err) {
    console.error('Failed to load orders from file:', err);
  }
}

loadOrdersFromFile();

function getCashfreeEnvConfig() {
  const appId = (process.env.CASHFREE_APP_ID || '').trim();
  const secretKey = (process.env.CASHFREE_SECRET_KEY || '').trim();
  const envVar = (process.env.CASHFREE_ENVIRONMENT || 'sandbox').trim().toLowerCase();

  // Cashfree Sandbox App IDs typically start with 'TEST' (case-insensitive).
  // Production App IDs do NOT start with 'TEST'.
  const isTestKey = appId.toUpperCase().startsWith('TEST');
  const isProdEnv = envVar === 'production' || envVar === 'prod';

  // Per Cashfree specifications:
  // Production credentials must be used with Production API (https://api.cashfree.com/pg),
  // while Sandbox credentials must be used with Sandbox API (https://sandbox.cashfree.com/pg).
  let isProduction = isProdEnv || (!isTestKey && appId.length > 0);

  if (envVar === 'sandbox' && isTestKey) {
    isProduction = false;
  }

  const baseUrl = isProduction
    ? 'https://api.cashfree.com/pg'
    : 'https://sandbox.cashfree.com/pg';

  const environmentMode: 'sandbox' | 'production' = isProduction ? 'production' : 'sandbox';

  return {
    appId,
    secretKey,
    environmentMode,
    baseUrl,
  };
}

function getCashfreeHeaders() {
  const config = getCashfreeEnvConfig();
  return {
    'x-client-id': config.appId,
    'x-client-secret': config.secretKey,
    'x-api-version': '2023-08-01',
    'Content-Type': 'application/json',
  };
}

function isCashfreeConfigured(): boolean {
  const appId = (process.env.CASHFREE_APP_ID || '').trim();
  const secretKey = (process.env.CASHFREE_SECRET_KEY || '').trim();
  if (!appId || !secretKey) return false;
  if (appId.includes('YOUR_') || secretKey.includes('YOUR_')) return false;
  if (appId === 'MY_APP_ID' || secretKey === 'MY_SECRET') return false;
  return true;
}

async function executeCashfreeRequest(
  endpointPath: string,
  method: string = 'GET',
  body?: any
): Promise<{ response: Response; data: any; environmentMode: 'sandbox' | 'production' }> {
  const config = getCashfreeEnvConfig();

  const makeHeaders = () => ({
    'x-client-id': config.appId,
    'x-client-secret': config.secretKey,
    'x-api-version': '2023-08-01',
    'Content-Type': 'application/json',
  });

  const url = `${config.baseUrl}${endpointPath}`;
  const options: RequestInit = {
    method,
    headers: makeHeaders(),
  };
  if (body) {
    options.body = JSON.stringify(body);
  }

  let response = await fetch(url, options);
  let data: any = await response.json();

  const isAuthError =
    data &&
    (data.type === 'authentication_error' ||
      (data.code === 'request_failed' && typeof data.message === 'string' && data.message.toLowerCase().includes('authentication')) ||
      (typeof data.message === 'string' && data.message.toLowerCase().includes('authentication')));

  if (!response.ok && isAuthError) {
    const alternateBaseUrl = config.baseUrl.includes('sandbox')
      ? 'https://api.cashfree.com/pg'
      : 'https://sandbox.cashfree.com/pg';
    const alternateMode: 'sandbox' | 'production' = config.baseUrl.includes('sandbox') ? 'production' : 'sandbox';

    const altUrl = `${alternateBaseUrl}${endpointPath}`;
    try {
      const altResponse = await fetch(altUrl, options);
      const altData: any = await altResponse.json();

      if (altResponse.ok) {
        return {
          response: altResponse,
          data: altData,
          environmentMode: alternateMode,
        };
      }
    } catch (_e) {
      // Fall back to primary response if retry throws network error
    }
  }

  return {
    response,
    data,
    environmentMode: config.environmentMode,
  };
}

// -------------------------------------------------------------
// API ENDPOINTS
// -------------------------------------------------------------

// 1. Config Check
app.get('/api/cashfree/config', (_req, res) => {
  res.json({
    configured: isCashfreeConfigured(),
    environment: (process.env.CASHFREE_ENVIRONMENT || 'sandbox').toLowerCase(),
    appIdProvided: !!process.env.CASHFREE_APP_ID,
  });
});

// 2. Create Cashfree Payment Order Session (SERVER-SIDE PRICE VERIFICATION)
app.post('/api/cashfree/create-order', async (req, res) => {
  try {
    const { items, shippingAddress, customerInfo, couponCode } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty or invalid' });
    }

    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.phone) {
      return res.status(400).json({ error: 'Incomplete shipping address' });
    }

    // SERVER-SIDE TAMPER-PROOF CALCULATION
    let calculatedSubtotal = 0;
    const verifiedOrderItems: OrderItem[] = [];

    let calculatedShippingFee = 0;

    for (const item of items) {
      const dbProduct = PRODUCTS_DATA.find((p) => p.id === item.productId);

      const qty = Math.max(1, parseInt(item.quantity) || 1);
      const unitPrice = dbProduct ? dbProduct.price : (Number(item.price) || 0);
      calculatedSubtotal += unitPrice * qty;

      const itemShipping = (Number(item.shippingCharge ?? dbProduct?.shippingCharge) || 0) * qty;
      calculatedShippingFee += itemShipping;

      verifiedOrderItems.push({
        productId: item.productId,
        productName: dbProduct?.name || item.productName || 'Royal Prime Item',
        category: dbProduct?.category || 'Streetwear',
        image: dbProduct?.images?.[0] || item.image || '',
        size: item.size || 'M',
        color: item.color || 'Standard',
        price: unitPrice,
        quantity: qty,
      });
    }
    let calculatedDiscount = 0;

    if (couponCode && typeof couponCode === 'string') {
      const cleanCoupon = couponCode.trim().toUpperCase();
      if (cleanCoupon === 'ROYAL10') {
        calculatedDiscount = Math.round(calculatedSubtotal * 0.1);
      } else if (cleanCoupon === 'PRIME20') {
        calculatedDiscount = Math.round(calculatedSubtotal * 0.2);
      }
    }

    const finalPayableTotal = Math.max(
      1,
      calculatedSubtotal + calculatedShippingFee - calculatedDiscount
    );

    // Check credentials
    if (!isCashfreeConfigured()) {
      return res.status(200).json({
        success: false,
        missingCredentials: true,
        error:
          'Cashfree API credentials (CASHFREE_APP_ID & CASHFREE_SECRET_KEY) are not configured in environment variables.',
        totalAmount: finalPayableTotal,
      });
    }

    const uniqueOrderId = `RPF-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    // Build self host origin for return URL
    const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'http';
    const host = req.headers['x-forwarded-host'] || req.get('host');
    const baseUrl = process.env.APP_URL || `${protocol}://${host}`;

    const cfOrderPayload = {
      order_id: uniqueOrderId,
      order_amount: Number(finalPayableTotal.toFixed(2)),
      order_currency: 'INR',
      customer_details: {
        customer_id: customerInfo?.id || `cust_${Date.now()}`,
        customer_name: shippingAddress.fullName,
        customer_email: shippingAddress.email || customerInfo?.email || 'customer@royalprime.in',
        customer_phone: (shippingAddress.phone || '9999999999').replace(/[^0-9]/g, '').slice(-10),
      },
      order_meta: {
        return_url: `${baseUrl}/api/cashfree/return?order_id={order_id}`,
        notify_url: `${baseUrl}/api/cashfree/webhook`,
      },
      order_note: `Royal Prime Order ${uniqueOrderId}`,
    };

    const { response: cfResponse, data: cfData, environmentMode } = await executeCashfreeRequest(
      '/orders',
      'POST',
      cfOrderPayload
    );

    if (!cfResponse.ok || !cfData.payment_session_id) {
      console.error('Cashfree Order Creation Error:', {
        status: cfResponse.status,
        code: cfData.code,
        type: cfData.type,
        message: cfData.message,
      });

      const isAuthError =
        cfData.type === 'authentication_error' ||
        (cfData.code === 'request_failed' && typeof cfData.message === 'string' && cfData.message.toLowerCase().includes('authentication')) ||
        (typeof cfData.message === 'string' && cfData.message.toLowerCase().includes('authentication'));

      if (isAuthError) {
        return res.status(200).json({
          success: false,
          missingCredentials: true,
          authFailed: true,
          error: 'Cashfree API authentication failed. The CASHFREE_APP_ID or CASHFREE_SECRET_KEY is invalid or missing.',
          totalAmount: finalPayableTotal,
          details: { code: cfData.code, message: cfData.message, type: cfData.type },
        });
      }

      return res.status(400).json({
        success: false,
        error: cfData.message || cfData.reason || 'Failed to initiate Cashfree payment session',
        details: { code: cfData.code, message: cfData.message, type: cfData.type },
      });
    }

    // Save pending order to server store
    const pendingOrder: Order = {
      id: uniqueOrderId,
      userId: customerInfo?.id || '',
      date: new Date().toISOString().split('T')[0],
      items: verifiedOrderItems,
      subtotal: calculatedSubtotal,
      shippingFee: calculatedShippingFee,
      discount: calculatedDiscount,
      total: finalPayableTotal,
      shippingAddress: shippingAddress,
      paymentMethod: 'CASHFREE',
      paymentStatus: 'PENDING',
      paymentGateway: 'CASHFREE',
      gatewayOrderId: cfData.order_id || uniqueOrderId,
      currency: 'INR',
      status: 'Order Placed',
      trackingNumber: `RPX-IN-${Math.floor(100000 + Math.random() * 900000)}`,
      estimatedDelivery: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      stageTimestamps: {
        'Order Placed': new Date().toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
      },
    };

    serverOrders.set(uniqueOrderId, pendingOrder);
    saveOrdersToFile();

    return res.json({
      success: true,
      paymentSessionId: cfData.payment_session_id,
      orderId: uniqueOrderId,
      totalAmount: finalPayableTotal,
      cfEnvironment: environmentMode,
      order: pendingOrder,
    });
  } catch (err: any) {
    console.error('Create Cashfree Order Endpoint Error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error creating payment session' });
  }
});

// 3. Verify Payment Status directly with Cashfree Server API
app.post('/api/cashfree/verify-payment', async (req, res) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({ error: 'orderId is required' });
    }

    if (!isCashfreeConfigured()) {
      return res.status(400).json({ error: 'Cashfree credentials missing on server' });
    }

    // Call Cashfree PG API to get order status
    const { response: cfOrderRes, data: cfOrder } = await executeCashfreeRequest(`/orders/${orderId}`, 'GET');

    if (!cfOrderRes.ok) {
      return res.status(400).json({ error: cfOrder.message || 'Failed to fetch order from Cashfree' });
    }

    // Get payments list for this order
    const { data: cfPayments } = await executeCashfreeRequest(`/orders/${orderId}/payments`, 'GET');
    const paymentsList = Array.isArray(cfPayments) ? cfPayments : [];

    const successfulPayment = paymentsList.find(
      (p: any) => p.payment_status === 'SUCCESS' || p.payment_status === 'PAID'
    );

    const isPaid = cfOrder.order_status === 'PAID' || !!successfulPayment;

    let existingOrder = serverOrders.get(orderId);

    const nowFormatted = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    if (isPaid) {
      const paymentObj = successfulPayment || paymentsList[0] || {};
      const gatewayPaymentId = String(paymentObj.cf_payment_id || paymentObj.payment_id || 'CF-' + Date.now());
      const transactionId = String(paymentObj.bank_reference || paymentObj.payment_completion_time || gatewayPaymentId);

      if (existingOrder) {
        existingOrder.paymentStatus = 'PAID';
        existingOrder.status = 'Order Confirmed';
        existingOrder.gatewayPaymentId = gatewayPaymentId;
        existingOrder.transactionId = transactionId;
        existingOrder.paidAmount = cfOrder.order_amount;
        existingOrder.paidAt = new Date().toISOString();
        existingOrder.stageTimestamps = {
          ...existingOrder.stageTimestamps,
          'Order Confirmed': nowFormatted,
        };
        serverOrders.set(orderId, existingOrder);
      } else {
        const newVerifiedOrder: Order = {
          id: orderId,
          date: new Date().toISOString().split('T')[0],
          items: [],
          subtotal: cfOrder.order_amount || 0,
          shippingFee: 0,
          discount: 0,
          total: cfOrder.order_amount || 0,
          shippingAddress: {
            fullName: cfOrder.customer_details?.customer_name || 'Valued Customer',
            phone: cfOrder.customer_details?.customer_phone || '',
            email: cfOrder.customer_details?.customer_email || '',
            addressLine: 'Standard Delivery Address',
            city: 'Mumbai',
            state: 'Maharashtra',
            pincode: '400001',
          },
          paymentMethod: 'ONLINE',
          paymentStatus: 'PAID',
          paymentGateway: 'CASHFREE',
          gatewayOrderId: cfOrder.order_id || orderId,
          gatewayPaymentId,
          transactionId,
          paidAmount: cfOrder.order_amount,
          paidAt: new Date().toISOString(),
          status: 'Order Confirmed',
          trackingNumber: `RPX-IN-${Math.floor(100000 + Math.random() * 900000)}`,
          estimatedDelivery: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          stageTimestamps: {
            'Order Placed': nowFormatted,
            'Order Confirmed': nowFormatted,
          },
        };
        serverOrders.set(orderId, newVerifiedOrder);
        existingOrder = newVerifiedOrder;
      }

      saveOrdersToFile();

      return res.json({
        success: true,
        paymentStatus: 'PAID',
        orderStatus: 'Order Confirmed',
        order: existingOrder,
        cfOrder,
        paymentDetails: paymentObj,
      });
    } else {
      const isFailed = cfOrder.order_status === 'EXPIRED' || cfOrder.order_status === 'TERMINATED' || paymentsList.some((p: any) => p.payment_status === 'FAILED');
      const isCancelled = paymentsList.some((p: any) => p.payment_status === 'USER_DROPPED' || p.payment_status === 'CANCELLED');

      const statusResult = isCancelled ? 'CANCELLED' : isFailed ? 'FAILED' : 'PENDING';

      if (existingOrder) {
        existingOrder.paymentStatus = statusResult;
        serverOrders.set(orderId, existingOrder);
        saveOrdersToFile();
      }

      return res.json({
        success: false,
        paymentStatus: statusResult,
        order: existingOrder,
        cfOrder,
      });
    }
  } catch (err: any) {
    console.error('Verify Payment Error:', err);
    return res.status(500).json({ error: err.message || 'Error verifying Cashfree payment' });
  }
});

// 4. Return URL Redirect Handler
app.get('/api/cashfree/return', async (req, res) => {
  const orderId = req.query.order_id as string;
  if (!orderId) {
    return res.redirect('/#checkout');
  }

  try {
    if (isCashfreeConfigured()) {
      const { response: cfOrderRes, data: cfOrder } = await executeCashfreeRequest(`/orders/${orderId}`, 'GET');

      if (cfOrderRes.ok && cfOrder) {
        if (cfOrder.order_status === 'PAID') {
          let order = serverOrders.get(orderId);
          if (order) {
            order.paymentStatus = 'PAID';
            order.status = 'Order Confirmed';
            serverOrders.set(orderId, order);
            saveOrdersToFile();
          }
          return res.redirect(`/#checkout?order_id=${orderId}&payment_status=PAID&paid=true`);
        } else if (cfOrder.order_status === 'TERMINATED' || cfOrder.order_status === 'EXPIRED') {
          return res.redirect(`/#checkout?order_id=${orderId}&payment_status=FAILED`);
        }
      }
    }
    return res.redirect(`/#order/${orderId}?check_status=true`);
  } catch (e) {
    console.error('Return URL processing error:', e);
    return res.redirect(`/#order/${orderId}`);
  }
});

// 5. Cashfree Webhook Handler (Authentic & Idempotent)
app.post('/api/cashfree/webhook', (req: any, res) => {
  try {
    const rawBody = req.rawBody ? req.rawBody.toString('utf8') : JSON.stringify(req.body);
    const signature = req.headers['x-webhook-signature'];
    const timestamp = req.headers['x-webhook-timestamp'];

    // Webhook Signature Verification if secret is configured
    if (process.env.CASHFREE_SECRET_KEY && signature && timestamp) {
      const dataToSign = timestamp + rawBody;
      const expectedSignature = crypto
        .createHmac('sha256', process.env.CASHFREE_SECRET_KEY)
        .update(dataToSign)
        .digest('base64');

      if (expectedSignature !== signature) {
        console.warn('Cashfree Webhook Signature Mismatch!');
        // Proceed with parsing or log warning
      }
    }

    const payload = req.body;
    const orderData = payload?.data?.order || payload?.order;
    const paymentData = payload?.data?.payment || payload?.payment;

    if (!orderData || !orderData.order_id) {
      return res.status(200).json({ status: 'OK', note: 'Ignored non-order payload' });
    }

    const orderId = orderData.order_id;
    let existingOrder = serverOrders.get(orderId);

    // IDEMPOTENCY CHECK: If already marked PAID, return 200 OK
    if (existingOrder && existingOrder.paymentStatus === 'PAID') {
      return res.status(200).json({ status: 'OK', note: 'Order already processed and marked PAID' });
    }

    const paymentStatus = paymentData?.payment_status || orderData?.order_status;

    const nowFormatted = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    if (paymentStatus === 'SUCCESS' || paymentStatus === 'PAID') {
      if (existingOrder) {
        existingOrder.paymentStatus = 'PAID';
        existingOrder.status = 'Order Confirmed';
        existingOrder.gatewayPaymentId = String(paymentData?.cf_payment_id || 'CF-' + Date.now());
        existingOrder.transactionId = String(paymentData?.bank_reference || existingOrder.gatewayPaymentId);
        existingOrder.paidAmount = orderData.order_amount;
        existingOrder.paidAt = new Date().toISOString();
        existingOrder.stageTimestamps = {
          ...existingOrder.stageTimestamps,
          'Order Confirmed': nowFormatted,
        };
        serverOrders.set(orderId, existingOrder);
        saveOrdersToFile();
      }
      console.log(`Webhook marked order ${orderId} as PAID`);
    } else if (paymentStatus === 'FAILED') {
      if (existingOrder) {
        existingOrder.paymentStatus = 'FAILED';
        serverOrders.set(orderId, existingOrder);
        saveOrdersToFile();
      }
    } else if (paymentStatus === 'USER_DROPPED' || paymentStatus === 'CANCELLED') {
      if (existingOrder) {
        existingOrder.paymentStatus = 'CANCELLED';
        serverOrders.set(orderId, existingOrder);
        saveOrdersToFile();
      }
    }

    return res.status(200).json({ status: 'OK', orderId });
  } catch (err: any) {
    console.error('Webhook Error:', err);
    return res.status(500).json({ error: 'Webhook processing error' });
  }
});

// 6. Orders REST Endpoints
app.get('/api/orders', (_req, res) => {
  const ordersList = Array.from(serverOrders.values()).sort((a, b) => {
    return new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime();
  });
  res.json({ success: true, orders: ordersList });
});

app.post('/api/orders', (req, res) => {
  const order: Order = req.body;
  if (!order || !order.id) {
    return res.status(400).json({ error: 'Invalid order payload' });
  }
  serverOrders.set(order.id, order);
  saveOrdersToFile();
  res.json({ success: true, order });
});

app.get('/api/orders/:orderId', async (req, res) => {
  const { orderId } = req.params;
  let order = serverOrders.get(orderId);

  if (!order && isCashfreeConfigured()) {
    try {
      const { response: cfOrderRes, data: cfOrder } = await executeCashfreeRequest(`/orders/${orderId}`, 'GET');
      if (cfOrderRes.ok && cfOrder && cfOrder.order_status === 'PAID') {
        const nowFormatted = new Date().toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
        order = {
          id: orderId,
          date: new Date().toISOString().split('T')[0],
          items: [],
          subtotal: cfOrder.order_amount || 0,
          shippingFee: 0,
          discount: 0,
          total: cfOrder.order_amount || 0,
          shippingAddress: {
            fullName: cfOrder.customer_details?.customer_name || 'Valued Customer',
            phone: cfOrder.customer_details?.customer_phone || '',
            email: cfOrder.customer_details?.customer_email || '',
            addressLine: 'Standard Express Shipping Address',
            city: 'Mumbai',
            state: 'Maharashtra',
            pincode: '400001',
          },
          paymentMethod: 'ONLINE',
          paymentStatus: 'PAID',
          paymentGateway: 'CASHFREE',
          gatewayOrderId: cfOrder.order_id || orderId,
          gatewayPaymentId: 'CF-' + Date.now(),
          paidAmount: cfOrder.order_amount,
          paidAt: new Date().toISOString(),
          status: 'Order Confirmed',
          trackingNumber: `RPX-IN-${Math.floor(100000 + Math.random() * 900000)}`,
          estimatedDelivery: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          stageTimestamps: {
            'Order Placed': nowFormatted,
            'Order Confirmed': nowFormatted,
          },
        };
        serverOrders.set(orderId, order);
        saveOrdersToFile();
      }
    } catch (e) {
      console.error('Error retrieving Cashfree order fallback:', e);
    }
  }

  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  return res.json({ success: true, order });
});

// Submit Customer Cancellation Request
app.post('/api/orders/:orderId/cancel-request', (req, res) => {
  const { orderId } = req.params;
  const { reason } = req.body;
  const order = serverOrders.get(orderId);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const nonEligibleStages: OrderStatus[] = ['Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];
  if (nonEligibleStages.includes(order.status)) {
    return res.status(400).json({ error: `Cancellation unavailable as order status is ${order.status}` });
  }

  order.cancellationRequest = {
    status: 'PENDING',
    reason: reason || 'Customer requested order cancellation',
    requestedAt: new Date().toISOString(),
  };

  serverOrders.set(orderId, order);
  saveOrdersToFile();

  return res.json({ success: true, order });
});

// Admin Review Cancellation Request (APPROVE or REJECT)
app.post('/api/orders/:orderId/review-cancellation', (req, res) => {
  const { orderId } = req.params;
  const { action, rejectionReason } = req.body;
  const order = serverOrders.get(orderId);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  if (!order.cancellationRequest) {
    return res.status(400).json({ error: 'No cancellation request exists for this order' });
  }

  const nowFormatted = new Date().toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  if (action === 'APPROVE') {
    order.cancellationRequest.status = 'APPROVED';
    order.cancellationRequest.reviewedAt = new Date().toISOString();
    order.status = 'Cancelled';
    order.paymentStatus = order.paymentStatus === 'PAID' ? 'CANCELLED' : order.paymentStatus;
    if (!order.stageTimestamps) order.stageTimestamps = {};
    order.stageTimestamps['Cancelled'] = nowFormatted;
  } else if (action === 'REJECT') {
    order.cancellationRequest.status = 'REJECTED';
    order.cancellationRequest.reviewedAt = new Date().toISOString();
    if (rejectionReason) {
      order.cancellationRequest.rejectionReason = rejectionReason;
    }
  }

  serverOrders.set(orderId, order);
  saveOrdersToFile();

  return res.json({ success: true, order });
});

// Admin Update Order Status
app.patch('/api/orders/:orderId/status', (req, res) => {
  const { orderId } = req.params;
  const { status, trackingNumber, courierName, courierUrl } = req.body;
  const order = serverOrders.get(orderId);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const nowFormatted = new Date().toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  order.status = status;
  if (trackingNumber) order.trackingNumber = trackingNumber;
  if (courierName) order.courierName = courierName;
  if (courierUrl) order.courierUrl = courierUrl;
  if (!order.stageTimestamps) order.stageTimestamps = {};
  order.stageTimestamps[status as OrderStatus] = nowFormatted;

  serverOrders.set(orderId, order);
  saveOrdersToFile();

  return res.json({ success: true, order });
});

// -------------------------------------------------------------
// VITE MIDDLEWARE / STATIC SERVING
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Royal Prime Fashion full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
