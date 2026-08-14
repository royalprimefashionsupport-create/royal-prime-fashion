import React, { useState } from 'react';
import {
  Star,
  ShoppingBag,
  Heart,
  Truck,
  RefreshCw,
  Ruler,
  Check,
  MapPin,
  Share2,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { REVIEWS_DATA } from '../data/products';
import { ProductGrid } from '../components/product/ProductGrid';
import { SizeGuideModal } from '../components/product/SizeGuideModal';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useNavigation } from '../context/NavigationContext';
import { useToast } from '../context/ToastContext';
import { useProducts } from '../context/ProductContext';

export const ProductDetailsPage: React.FC = () => {
  const { params, navigateTo } = useNavigation();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showToast } = useToast();
  const { products } = useProducts();

  const productId = params.productId || 'baggy-001';
  const product = products.find((p) => p.id === productId);

  // If product not found or not active (unless admin), show placeholder or not found
  // 'Hidden' products are allowed via direct link, but 'Inactive' are not.
  const isAvailable = product && (!product.status || product.status === 'Active' || product.status === 'Hidden');
  
  if (!product || !isAvailable) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="text-3xl font-display font-extrabold text-white mb-4 uppercase">PRODUCT NOT AVAILABLE</h1>
        <p className="text-zinc-400 mb-8">This product may have been removed or is currently unavailable.</p>
        <button 
          onClick={() => navigateTo('shop')}
          className="px-8 py-3 bg-[#FFB000] text-black font-extrabold text-xs uppercase rounded-xl"
        >
          BACK TO SHOP
        </button>
      </div>
    );
  }

  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || 'L');
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0]?.name || 'Standard');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'details' | 'fabric' | 'reviews'>('details');

  const [pincode, setPincode] = useState('');
  const [pincodeCheckResult, setPincodeCheckResult] = useState<string | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const inWishlist = isInWishlist(product.id);

  const handleAddToCart = () => {
    addToCart(product, selectedSize, selectedColor, quantity);
  };

  const handleBuyNow = () => {
    addToCart(product, selectedSize, selectedColor, quantity);
    navigateTo('checkout');
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (pincode.length === 6 && /^\d+$/.test(pincode)) {
      setPincodeCheckResult(`Express Delivery available to ${pincode} in 2-3 Business Days via Air Delivery.`);
    } else {
      setPincodeCheckResult('Please enter a valid 6-digit Indian PIN Code.');
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: `Check out ${product.name} on Royal Prime Fashion!`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast('Product link copied to clipboard!', 'info');
    }
  };

  const relatedProducts = products.filter(
    (p) => p.category === product.category && p.id !== product.id && (!p.status || p.status === 'Active')
  ).slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs text-zinc-400">
        <button onClick={() => navigateTo('home')} className="hover:text-white">
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <button onClick={() => navigateTo('shop')} className="hover:text-white">
          Shop
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <button onClick={() => navigateTo('shop', { category: product.category })} className="hover:text-white">
          {product.category}
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-amber-400 font-bold truncate">{product.name}</span>
      </div>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Left: Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-[3/4] w-full rounded-3xl overflow-hidden bg-zinc-950 border border-zinc-800 shadow-2xl">
            <img
              src={product.images?.[activeImgIndex] || product.images?.[0] || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600'}
              alt={product.name}
              className="w-full h-full object-cover object-center"
            />
            {product.discount > 0 && (
              <span className="absolute top-4 left-4 bg-amber-400 text-black text-xs font-extrabold uppercase px-3 py-1 rounded-full shadow-lg">
                {product.discount}% OFF
              </span>
            )}
            <button
              onClick={handleShare}
              className="absolute top-4 right-4 p-3 rounded-full bg-black/60 text-white hover:bg-black/90 backdrop-blur-md transition-all"
              title="Share product"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>

          {/* Thumbnails list */}
          <div className="flex gap-3 overflow-x-auto pb-2">
            {product.images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImgIndex(idx)}
                className={`relative w-20 h-24 rounded-2xl overflow-hidden border-2 shrink-0 transition-all ${
                  activeImgIndex === idx
                    ? 'border-amber-400 opacity-100 scale-105'
                    : 'border-zinc-800 opacity-60 hover:opacity-100'
                }`}
              >
                <img src={img || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600'} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Product Info & Purchase Options */}
        <div className="space-y-6">
          <div>
            <span className="text-xs font-bold text-amber-400 tracking-widest uppercase block mb-1">
              {product.category} &bull; ROYAL PRIME STREETWEAR
            </span>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-white tracking-wide uppercase mb-3">
              {product.name}
            </h1>

            {/* Rating Summary */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full text-amber-400 text-xs font-bold">
                <Star className="w-4 h-4 fill-current" />
                <span>{product.rating} / 5.0</span>
              </div>
              <span className="text-xs text-zinc-400">
                Based on <strong className="text-white">{product.reviewsCount}</strong> verified buyer reviews
              </span>
            </div>
          </div>

          {/* Pricing Box */}
          <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 flex items-center justify-between">
            <div className="flex items-baseline gap-3">
              <span className="font-display font-extrabold text-3xl text-white">
                &#8377;{product.price.toLocaleString('en-IN')}
              </span>
              {product.mrp > product.price && (
                <span className="text-base text-zinc-500 line-through">
                  &#8377;{product.mrp.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            <span className="text-xs text-zinc-400">Inclusive of all taxes & GST</span>
          </div>

          {/* COD & Shipping Availability Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className={`px-4 py-2.5 rounded-xl border flex items-center gap-2.5 ${
              product.codAvailable 
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                : 'bg-red-500/10 border-red-500/30 text-red-400'
            }`}>
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span className="text-[10px] font-extrabold uppercase tracking-wider">
                {product.codAvailable ? 'COD Available' : 'COD Not Available'}
              </span>
            </div>

            <div className="px-4 py-2.5 rounded-xl border bg-zinc-900/80 border-zinc-800 text-zinc-300 flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-[10px] font-extrabold uppercase tracking-wider">
                {Number(product.shippingCharge) > 0 ? `Shipping: ₹${product.shippingCharge}` : 'FREE SHIPPING'}
              </span>
            </div>
          </div>

          {/* Size Selector */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-bold text-white uppercase tracking-wider">
                Select Size: <span className="text-amber-400">{selectedSize}</span>
              </label>
              <button
                onClick={() => setSizeGuideOpen(true)}
                className="text-xs font-bold text-amber-400 hover:underline flex items-center gap-1"
              >
                <Ruler className="w-3.5 h-3.5" /> Size Guide
              </button>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`w-12 h-12 rounded-xl font-bold text-sm uppercase border transition-all ${
                    selectedSize === size
                      ? 'bg-amber-500 border-amber-400 text-black shadow-lg shadow-amber-500/20 scale-105'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Colors Selector */}
          {product.colors.length > 0 && (
            <div>
              <label className="text-xs font-bold text-white uppercase tracking-wider block mb-3">
                Color Option: <span className="text-amber-400">{selectedColor}</span>
              </label>
              <div className="flex items-center gap-3">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    onClick={() => setSelectedColor(c.name)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${
                      selectedColor === c.name
                        ? 'bg-zinc-900 border-amber-400 text-white'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full border border-zinc-700" style={{ backgroundColor: c.hex }} />
                    <span className="text-xs font-medium">{c.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity Selector */}
          <div>
            <label className="text-xs font-bold text-white uppercase tracking-wider block mb-2">Quantity</label>
            <div className="flex items-center w-36 border border-zinc-800 bg-zinc-900 rounded-2xl">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-12 py-3 text-zinc-400 hover:text-white font-bold text-sm"
              >
                -
              </button>
              <span className="flex-grow text-center font-bold text-sm text-white">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-12 py-3 text-zinc-400 hover:text-white font-bold text-sm"
              >
                +
              </button>
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              onClick={handleAddToCart}
              className="py-4 bg-zinc-900 border-2 border-amber-500/80 hover:bg-zinc-800 text-amber-400 font-extrabold text-xs uppercase tracking-wider rounded-2xl flex items-center justify-center gap-2 shadow-xl transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              Add to Cart
            </button>
            <button
              onClick={handleBuyNow}
              className="py-4 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-xl shadow-amber-500/20 hover:scale-105 transition-all"
            >
              Buy Now
            </button>
          </div>

          {/* Wishlist Button */}
          <button
            onClick={() => toggleWishlist(product)}
            className="w-full py-3 bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-2xl text-xs font-bold text-zinc-300 hover:text-white flex items-center justify-center gap-2 transition-colors"
          >
            <Heart className={`w-4 h-4 ${inWishlist ? 'fill-amber-400 text-amber-400' : ''}`} />
            {inWishlist ? 'Saved in Wishlist' : 'Add to Wishlist'}
          </button>

          {/* Pincode Express Shipping Check */}
          <div className="p-4 bg-zinc-900/60 border border-zinc-800 rounded-2xl space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-white uppercase">
              <Truck className="w-4 h-4 text-amber-400" />
              Check Delivery & COD Availability
            </div>
            <form onSubmit={handleCheckPincode} className="flex gap-2">
              <input
                type="text"
                placeholder="Enter 6-digit PIN Code"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-500 px-3 py-2 rounded-xl focus:outline-none focus:border-amber-500 w-full"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-amber-500 text-black font-bold text-xs uppercase rounded-xl shrink-0"
              >
                Check
              </button>
            </form>
            {pincodeCheckResult && (
              <p className="text-xs text-amber-400 bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20">
                {pincodeCheckResult}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Tabs Section: Product Specs, Fabric, Reviews */}
      <div className="pt-8 border-t border-zinc-900">
        <div className="flex border-b border-zinc-800 gap-6">
          <button
            onClick={() => setActiveTab('details')}
            className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 transition-all ${
              activeTab === 'details'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            Product Details
          </button>
          <button
            onClick={() => setActiveTab('fabric')}
            className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 transition-all ${
              activeTab === 'fabric'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            Fabric & Fit Care
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 transition-all ${
              activeTab === 'reviews'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            Reviews ({product.reviewsCount})
          </button>
        </div>

        <div className="py-6">
          {activeTab === 'details' && (
            <div className="space-y-4 max-w-3xl text-sm text-zinc-300 leading-relaxed">
              <p>{product.description}</p>
              <ul className="space-y-2 text-xs text-zinc-400 pt-2">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-400 shrink-0" />
                  <strong>Silhouette:</strong> {product.fit}
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-400 shrink-0" />
                  <strong>Fabric Composition:</strong> {product.fabric}
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-400 shrink-0" />
                  <strong>Origin:</strong> Designed & Crafted in Mumbai, India
                </li>
              </ul>
            </div>
          )}

          {activeTab === 'fabric' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl">
              <div className="p-4 bg-zinc-900/60 rounded-2xl border border-zinc-800 space-y-2">
                <h4 className="font-bold text-amber-400 text-xs uppercase">Fabric & Material</h4>
                <p className="text-xs text-zinc-300">{product.fabric}</p>
              </div>
              <div className="p-4 bg-zinc-900/60 rounded-2xl border border-zinc-800 space-y-2">
                <h4 className="font-bold text-amber-400 text-xs uppercase">Care Instructions</h4>
                <p className="text-xs text-zinc-300">{product.care}</p>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-4 max-w-3xl">
              {REVIEWS_DATA.slice(0, 3).map((rev) => (
                <div key={rev.id} className="p-4 bg-zinc-900/40 rounded-2xl border border-zinc-800/80">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-white">{rev.userName} ({rev.userCity})</span>
                    <span className="text-[10px] text-zinc-500">{rev.date}</span>
                  </div>
                  <div className="flex text-amber-400 mb-2">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-xs text-zinc-300">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-zinc-900">
          <ProductGrid products={relatedProducts} title="YOU MIGHT ALSO LIKE" />
        </section>
      )}

      {/* Size Guide Modal */}
      {sizeGuideOpen && <SizeGuideModal onClose={() => setSizeGuideOpen(false)} category={product.category} />}
    </div>
  );
};
