import { load } from '@cashfreepayments/cashfree-js';

declare global {
  interface Window {
    Cashfree?: (config: { mode: 'sandbox' | 'production' }) => {
      checkout: (options: {
        paymentSessionId: string;
        redirectTarget?: '_self' | '_modal' | '_blank';
      }) => Promise<any>;
    };
  }
}

let scriptLoadPromise: Promise<boolean> | null = null;

/**
 * Loads the official Cashfree Web SDK v3 script:
 * https://sdk.cashfree.com/js/v3/cashfree.js
 */
export function loadCashfreeScript(): Promise<boolean> {
  if (typeof window !== 'undefined' && window.Cashfree) {
    return Promise.resolve(true);
  }

  if (scriptLoadPromise) {
    return scriptLoadPromise;
  }

  scriptLoadPromise = new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve(false);
      return;
    }

    const existingScript = document.getElementById('cashfree-js-sdk') as HTMLScriptElement | null;
    if (existingScript) {
      if (window.Cashfree) {
        resolve(true);
      } else {
        existingScript.addEventListener('load', () => resolve(true));
        existingScript.addEventListener('error', () => resolve(false));
      }
      return;
    }

    const script = document.createElement('script');
    script.id = 'cashfree-js-sdk';
    script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      console.error('Failed to load official Cashfree Web SDK v3 script from https://sdk.cashfree.com/js/v3/cashfree.js');
      resolve(false);
    };
    document.head.appendChild(script);
  });

  return scriptLoadPromise;
}

/**
 * Initiates Cashfree Checkout using the official SDK v3.
 * Uses redirectTarget: '_self' to redirect the window to Cashfree checkout.
 */
export async function openCashfreeCheckout(
  paymentSessionId: string,
  environment: 'sandbox' | 'production' = 'sandbox'
): Promise<void> {
  const mode = environment === 'production' ? 'production' : 'sandbox';

  // Strategy 1: Try npm package @cashfreepayments/cashfree-js
  try {
    const cashfreeSdk = await load({ mode });
    if (cashfreeSdk && typeof cashfreeSdk.checkout === 'function') {
      await cashfreeSdk.checkout({
        paymentSessionId,
        redirectTarget: '_self',
      });
      return;
    }
  } catch (err) {
    console.warn('Notice loading npm Cashfree SDK, falling back to script load...', err);
  }

  // Strategy 2: Use window.Cashfree loaded from https://sdk.cashfree.com/js/v3/cashfree.js
  const scriptLoaded = await loadCashfreeScript();
  if (scriptLoaded && typeof window.Cashfree === 'function') {
    const cashfree = window.Cashfree({ mode });
    if (cashfree && typeof cashfree.checkout === 'function') {
      await cashfree.checkout({
        paymentSessionId,
        redirectTarget: '_self',
      });
      return;
    }
  }

  throw new Error('Cashfree Web SDK failed to initialize. Please verify network connectivity.');
}

export function getCurrentAppDomain(): string {
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  return '';
}
