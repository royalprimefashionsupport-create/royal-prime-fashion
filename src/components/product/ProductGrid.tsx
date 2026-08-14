import React, { useState } from 'react';
import { Product } from '../../types';
import { ProductCard } from './ProductCard';
import { QuickViewModal } from './QuickViewModal';
import { ShoppingBag } from 'lucide-react';

interface ProductGridProps {
  products: Product[];
  title?: string;
  subtitle?: string;
}

export const ProductGrid: React.FC<ProductGridProps> = ({ products, title, subtitle }) => {
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  if (!products || products.length === 0) {
    return (
      <div className="py-16 text-center bg-zinc-900/30 rounded-3xl border border-zinc-800/80 p-8 my-6">
        <div className="w-16 h-16 rounded-full bg-zinc-800/80 flex items-center justify-center mx-auto mb-4 text-zinc-500">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h3 className="font-display font-bold text-lg text-white mb-1">No Streetwear Items Found</h3>
        <p className="text-zinc-400 text-sm max-w-sm mx-auto">
          Try adjusting your search or filters to discover our latest streetwear drops.
        </p>
      </div>
    );
  }

  return (
    <div className="my-8">
      {(title || subtitle) && (
        <div className="mb-8">
          {title && (
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-wide uppercase">
              {title}
            </h2>
          )}
          {subtitle && <p className="text-zinc-400 text-sm mt-1">{subtitle}</p>}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onQuickView={(p) => setQuickViewProduct(p)}
          />
        ))}
      </div>

      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </div>
  );
};
