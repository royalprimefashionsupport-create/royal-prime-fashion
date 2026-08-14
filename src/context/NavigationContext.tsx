import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type RoutePath =
  | 'home'
  | 'shop'
  | 'product-details'
  | 'cart'
  | 'wishlist'
  | 'checkout'
  | 'login'
  | 'register'
  | 'account'
  | 'orders'
  | 'order-details'
  | 'about'
  | 'contact'
  | 'faq'
  | 'privacy-policy'
  | 'terms'
  | 'return-policy'
  | 'shipping-policy'
  | 'admin';

interface NavigationState {
  currentRoute: RoutePath;
  params: {
    productId?: string;
    orderId?: string;
    category?: string;
    search?: string;
  };
}

interface NavigationContextType {
  route: RoutePath;
  params: NavigationState['params'];
  navigateTo: (route: RoutePath, params?: NavigationState['params']) => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

const parseHash = (): NavigationState => {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash) return { currentRoute: 'home', params: {} };

  const [path, queryString] = hash.split('?');
  const pathParts = path.split('/');

  const searchParams = new URLSearchParams(queryString || '');
  const params: NavigationState['params'] = {
    category: searchParams.get('category') || undefined,
    search: searchParams.get('search') || undefined,
  };

  const mainPath = pathParts[0].toLowerCase();

  if (mainPath === 'product' && pathParts[1]) {
    return { currentRoute: 'product-details', params: { ...params, productId: pathParts[1] } };
  }

  if (mainPath === 'order' && pathParts[1]) {
    return { currentRoute: 'order-details', params: { ...params, orderId: pathParts[1] } };
  }

  const validRoutes: RoutePath[] = [
    'home',
    'shop',
    'product-details',
    'cart',
    'wishlist',
    'checkout',
    'login',
    'register',
    'account',
    'orders',
    'order-details',
    'about',
    'contact',
    'faq',
    'privacy-policy',
    'terms',
    'return-policy',
    'shipping-policy',
    'admin',
  ];

  if (validRoutes.includes(mainPath as RoutePath)) {
    return { currentRoute: mainPath as RoutePath, params };
  }

  return { currentRoute: 'home', params: {} };
};

export const NavigationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [navState, setNavState] = useState<NavigationState>(parseHash);

  useEffect(() => {
    const handleHashChange = () => {
      setNavState(parseHash());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (route: RoutePath, params: NavigationState['params'] = {}) => {
    let hash = `#${route}`;

    if (route === 'product-details' && params.productId) {
      hash = `#product/${params.productId}`;
    } else if (route === 'order-details' && params.orderId) {
      hash = `#order/${params.orderId}`;
    }

    const query = new URLSearchParams();
    if (params.category) query.set('category', params.category);
    if (params.search) query.set('search', params.search);

    const queryString = query.toString();
    if (queryString) {
      hash += `?${queryString}`;
    }

    window.location.hash = hash;
    setNavState({ currentRoute: route, params });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <NavigationContext.Provider
      value={{
        route: navState.currentRoute,
        params: navState.params,
        navigateTo,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
};

export const useNavigation = () => {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
};
