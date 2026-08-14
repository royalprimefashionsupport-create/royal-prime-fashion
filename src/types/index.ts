export type CategoryName = 'Baggy' | 'Track Pants' | 'Cargo' | 'T-Shirts' | 'Shorts' | 'Hoodies' | string;

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  image: string;
  tagline: string;
  status: 'Active' | 'Inactive';
  itemCount?: number;
}

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string; // e.g. baggy-001, track-001, cargo-001, tshirt-001
  name: string;
  category: CategoryName;
  price: number;
  mrp: number;
  discount: number; // percentage
  rating: number;
  reviewsCount: number;
  images: string[];
  description: string;
  fabric: string;
  fit: string;
  care: string;
  sizes: string[];
  colors: ProductColor[];
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isTrending?: boolean;
  isFeatured?: boolean;
  inStock: boolean;
  stockQuantity?: number;
  codAvailable?: boolean;
  shippingCharge?: number;
  status?: 'Active' | 'Hidden' | 'Inactive';
  createdAt?: string;
  keywords: string[];
}

export interface CartItem {
  product: Product;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
}

export interface WishlistItem {
  product: Product;
  addedAt: string;
}

export interface Address {
  id?: string;
  fullName: string;
  phone: string;
  email: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

export interface OrderItem {
  productId: string;
  productName: string;
  category: CategoryName;
  image: string;
  size: string;
  color: string;
  price: number;
  quantity: number;
}

export type OrderStatus =
  | 'Order Placed'
  | 'Order Confirmed'
  | 'Processing'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export interface CancellationRequest {
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reason?: string;
  requestedAt: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export interface OrderStageTimestamp {
  stage: OrderStatus;
  timestamp: string;
  location?: string;
  note?: string;
}

export type PaymentStatus = 'PAID' | 'PENDING' | 'FAILED' | 'CANCELLED';

export interface Order {
  id: string; // e.g. RPF-2026-88192
  userId?: string;
  date: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  shippingAddress: Address;
  paymentMethod: 'COD' | 'ONLINE' | 'CASHFREE';
  paymentStatus?: PaymentStatus;
  paymentGateway?: string;
  gatewayOrderId?: string;
  gatewayPaymentId?: string;
  transactionId?: string;
  paidAmount?: number;
  paidAt?: string;
  currency?: string;
  status: OrderStatus;
  createdAt?: string;
  trackingNumber?: string;
  estimatedDelivery?: string;
  courierName?: string;
  courierUrl?: string;
  dispatchDate?: string;
  currentLocation?: string;
  stageTimestamps?: Partial<Record<OrderStatus, string>>;
  cancellationRequest?: CancellationRequest;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  addresses: Address[];
}

export interface FilterState {
  category: string;
  minPrice: number;
  maxPrice: number;
  sortBy: 'featured' | 'price-low' | 'price-high' | 'rating' | 'newest' | 'bestselling';
  searchQuery: string;
  inStockOnly: boolean;
  size: string;
}

export interface Review {
  id: string;
  userName: string;
  userCity: string;
  rating: number;
  date: string;
  comment: string;
  productName: string;
  verifiedPurchase: boolean;
}
