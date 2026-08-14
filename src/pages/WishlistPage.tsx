import React from 'react';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useNavigation } from '../context/NavigationContext';

export const WishlistPage: React.FC = () => {
  const { wishlist, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { navigateTo } = useNavigation();

  const handleMoveToCart = (product: any) => {
    addToCart(product, product.sizes[0] || 'L', product.colors[0]?.name || 'Standard', 1);
    removeFromWishlist(product.id);
  };

  if (wishlist.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center mx-auto mb-6 text-zinc-500">
          <Heart className="w-10 h-10" />
        </div>
        <h1 className="font-display font-extrabold text-3xl text-white uppercase tracking-wider mb-2">
          YOUR WISHLIST IS EMPTY
        </h1>
        <p className="text-zinc-400 text-sm max-w-md mx-auto mb-8">
          Save your favorite baggy denim, tactical cargos, and oversized hoodies here to grab them before they sell out.
        </p>
        <button
          onClick={() => navigateTo('shop')}
          className="px-8 py-4 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-xl shadow-amber-500/20 hover:scale-105 transition-all inline-flex items-center gap-2"
        >
          Explore Catalog <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white uppercase tracking-tight">
            MY SAVED WISHLIST
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            {wishlist.length} saved item{wishlist.length > 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={clearWishlist}
          className="text-xs text-red-400 hover:underline font-semibold flex items-center gap-1"
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear Wishlist
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {wishlist.map(({ product }) => (
          <div
            key={product.id}
            className="group relative bg-zinc-900/80 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-amber-500/50 transition-all"
          >
            <div
              onClick={() => navigateTo('product-details', { productId: product.id })}
              className="relative aspect-[3/4] w-full bg-black cursor-pointer overflow-hidden"
            >
              <img
                src={product.images?.[0] || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600'}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeFromWishlist(product.id);
                }}
                className="absolute top-3 right-3 p-2 bg-black/60 text-zinc-300 hover:text-red-400 rounded-full backdrop-blur-md"
                title="Remove"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 flex flex-col flex-grow justify-between">
              <div>
                <span className="text-[10px] font-bold text-amber-400 tracking-widest uppercase">
                  {product.category}
                </span>
                <h3
                  onClick={() => navigateTo('product-details', { productId: product.id })}
                  className="font-display font-bold text-sm text-white line-clamp-1 hover:text-amber-300 transition-colors cursor-pointer mb-2"
                >
                  {product.name}
                </h3>
                <p className="font-display font-extrabold text-base text-white">
                  &#8377;{product.price.toLocaleString('en-IN')}
                </p>
              </div>

              <button
                onClick={() => handleMoveToCart(product)}
                className="mt-4 w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 transition-all shadow-md"
              >
                <ShoppingBag className="w-3.5 h-3.5" /> Move to Cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
