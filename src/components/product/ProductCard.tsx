import React, { useState } from 'react';
import { Star, Heart, Eye, ShoppingBag } from 'lucide-react';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useNavigation } from '../../context/NavigationContext';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onQuickView }) => {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { navigateTo } = useNavigation();

  const [currentImgIndex, setCurrentImgIndex] = useState(0);

  const inWishlist = isInWishlist(product.id);

  const handleCardClick = () => {
    navigateTo('product-details', { productId: product.id });
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, product.sizes[0], product.colors[0]?.name, 1);
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product);
  };

  const handleQuickViewClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onQuickView) onQuickView(product);
  };

  return (
    <div
      onClick={handleCardClick}
      onMouseEnter={() => {
        if (product.images.length > 1) setCurrentImgIndex(1);
      }}
      onMouseLeave={() => {
        setCurrentImgIndex(0);
      }}
      className="group relative bg-[#111111] border border-zinc-800/90 rounded-2xl overflow-hidden hover:border-[#FFB000]/60 hover:shadow-2xl hover:shadow-[#FFB000]/10 transition-all duration-300 flex flex-col cursor-pointer"
    >
      {/* Badges Overlay */}
      <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1 pointer-events-none">
        {product.discount > 0 && (
          <span className="bg-[#FFB000] text-black text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded shadow-md">
            {product.discount}% OFF
          </span>
        )}
        {product.isTrending && (
          <span className="bg-red-600 text-white text-[9px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded shadow-md">
            HOT TREND
          </span>
        )}
        {!product.isTrending && product.isNewArrival && (
          <span className="bg-zinc-950/90 text-amber-300 border border-amber-400/30 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded backdrop-blur-md">
            NEW DROP
          </span>
        )}
      </div>

      {/* Wishlist Heart Button */}
      <button
        onClick={handleWishlistClick}
        aria-label="Add to wishlist"
        className={`absolute top-2.5 right-2.5 z-10 p-2 rounded-full backdrop-blur-md transition-all duration-200 ${
          inWishlist
            ? 'bg-[#FFB000] text-black scale-105 shadow-md shadow-[#FFB000]/30'
            : 'bg-black/70 text-zinc-300 hover:text-[#FFB000] hover:bg-black/90'
        }`}
      >
        <Heart className={`w-3.5 h-3.5 ${inWishlist ? 'fill-current' : ''}`} />
      </button>

      {/* Product Image Container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#080808]">
        <img
          src={product.images?.[currentImgIndex] || product.images?.[0] || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600'}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
        />

        {/* Quick View Overlay on Desktop */}
        {onQuickView && (
          <div className="absolute inset-x-2.5 bottom-2.5 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hidden sm:block">
            <button
              onClick={handleQuickViewClick}
              className="w-full py-2 bg-black/90 backdrop-blur-md border border-zinc-700 text-zinc-200 hover:text-[#FFB000] hover:border-[#FFB000] text-[11px] font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 shadow-lg transition-all"
            >
              <Eye className="w-3.5 h-3.5" />
              Quick View
            </button>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-3 sm:p-4 flex flex-col flex-grow justify-between bg-[#111111] space-y-2">
        <div>
          {/* Category & Rating */}
          <div className="flex items-center justify-between gap-1 mb-1">
            <span className="text-[10px] font-bold tracking-widest text-[#FFB000] uppercase">
              {product.category}
            </span>
            <div className="flex items-center gap-1 text-[11px] font-bold text-white">
              <Star className="w-3 h-3 text-[#FFB000] fill-[#FFB000]" />
              <span>{product.rating}</span>
              <span className="text-[10px] text-zinc-500 font-normal">({product.reviewsCount})</span>
            </div>
          </div>

          {/* Product Name */}
          <h3 className="font-display font-semibold text-xs sm:text-sm text-zinc-100 group-hover:text-[#FFB000] transition-colors line-clamp-1">
            {product.name}
          </h3>
        </div>

        {/* Price & Add to Cart Button */}
        <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="font-display font-extrabold text-sm sm:text-base text-white">
              &#8377;{product.price.toLocaleString('en-IN')}
            </span>
            {product.mrp > product.price && (
              <span className="text-[11px] text-zinc-500 line-through font-normal">
                &#8377;{product.mrp.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <button
            onClick={handleQuickAdd}
            className="px-2.5 py-1.5 rounded-xl bg-[#FFB000] hover:bg-[#D89400] text-black font-extrabold text-xs uppercase tracking-wider flex items-center gap-1 shadow-md hover:scale-105 active:scale-95 transition-all shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
};
