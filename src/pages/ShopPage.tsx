import React, { useState, useMemo, useEffect } from 'react';
import { Search, SlidersHorizontal, X, ArrowUpDown, Sparkles } from 'lucide-react';
import { getActiveCategories } from '../data/products';
import { FilterState, CategoryName } from '../types';
import { ProductGrid } from '../components/product/ProductGrid';
import { useNavigation } from '../context/NavigationContext';
import { useProducts } from '../context/ProductContext';

export const ShopPage: React.FC = () => {
  const { params, navigateTo } = useNavigation();
  const { products } = useProducts();

  const [filters, setFilters] = useState<FilterState>({
    category: params.category || 'All',
    minPrice: 0,
    maxPrice: 6000,
    sortBy: 'featured',
    searchQuery: params.search || '',
    inStockOnly: false,
    size: 'All',
  });

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    if (params.category) {
      setFilters((prev) => ({ ...prev, category: params.category || 'All' }));
    }
    if (params.search) {
      setFilters((prev) => ({ ...prev, searchQuery: params.search || '' }));
    }
  }, [params]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // Status filter: Only show Active products to customers
      if (product.status && product.status !== 'Active') {
        return false;
      }

      // Category filter
      if (filters.category !== 'All' && product.category !== filters.category) {
        return false;
      }

      // Price filter
      if (product.price < filters.minPrice || product.price > filters.maxPrice) {
        return false;
      }

      // Size filter
      if (filters.size !== 'All' && !product.sizes.includes(filters.size as any)) {
        return false;
      }

      // Search filter
      if (filters.searchQuery.trim()) {
        const query = filters.searchQuery.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(query);
        const matchesCategory = product.category.toLowerCase().includes(query);
        const matchesDesc = product.description.toLowerCase().includes(query);
        const matchesKeywords = product.keywords.some((k) => k.toLowerCase().includes(query));

        if (!matchesName && !matchesCategory && !matchesDesc && !matchesKeywords) {
          return false;
        }
      }

      return true;
  }).sort((a, b) => {
    if (filters.sortBy === 'price-low') return a.price - b.price;
    if (filters.sortBy === 'price-high') return b.price - a.price;
    if (filters.sortBy === 'rating') return b.rating - a.rating;
    if (filters.sortBy === 'newest') {
      const dateA = a.createdAt || '';
      const dateB = b.createdAt || '';
      return dateB.localeCompare(dateA);
    }
    if (filters.sortBy === 'bestselling') return (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0);
    return 0; // featured default (preserves context order)
  });
  }, [filters, products]);

  const handleCategorySelect = (categoryName: string) => {
    setFilters((prev) => ({ ...prev, category: categoryName }));
    navigateTo('shop', { category: categoryName === 'All' ? undefined : categoryName });
  };

  const handleClearFilters = () => {
    setFilters({
      category: 'All',
      minPrice: 0,
      maxPrice: 6000,
      sortBy: 'featured',
      searchQuery: '',
      inStockOnly: false,
      size: 'All',
    });
    navigateTo('shop');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Banner */}
      <div className="mb-8 p-6 sm:p-10 bg-gradient-to-r from-zinc-950 via-zinc-900 to-amber-950/60 rounded-3xl border border-zinc-800">
        <div className="flex items-center gap-2 text-xs font-bold text-amber-400 tracking-widest uppercase mb-1">
          <Sparkles className="w-4 h-4" />
          <span>ROYAL PRIME CATALOG</span>
        </div>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white uppercase tracking-tight">
          SHOP STREETWEAR COLLECTIONS
        </h1>
        <p className="text-zinc-400 text-xs sm:text-sm mt-1 max-w-xl">
          Browse our full lineup of 300–400 GSM heavyweight apparel, baggy denim, tactical cargos, and oversized hoodies.
        </p>
      </div>

      {/* Quick Search & Mobile Filter Toggle */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
        <div className="relative w-full md:w-96">
          <input
            type="text"
            placeholder="Search products by name, category, or fabric..."
            value={filters.searchQuery}
            onChange={(e) => setFilters((prev) => ({ ...prev, searchQuery: e.target.value }))}
            className="w-full bg-zinc-900 border border-zinc-800 text-sm text-white placeholder-zinc-500 pl-10 pr-4 py-3 rounded-2xl focus:outline-none focus:border-amber-500"
          />
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
          {filters.searchQuery && (
            <button
              onClick={() => setFilters((prev) => ({ ...prev, searchQuery: '' }))}
              className="absolute right-3 top-3 text-zinc-500 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
          {/* Mobile Filter Trigger */}
          <button
            onClick={() => setMobileFilterOpen(true)}
            className="md:hidden flex items-center gap-2 px-4 py-2.5 bg-zinc-900 border border-zinc-800 text-xs font-bold text-white rounded-xl"
          >
            <SlidersHorizontal className="w-4 h-4 text-amber-400" />
            Filters
          </button>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-amber-400 shrink-0 hidden sm:block" />
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters((prev) => ({ ...prev, sortBy: e.target.value as any }))}
              className="bg-zinc-900 border border-zinc-800 text-xs font-bold text-white py-2.5 px-3 rounded-xl focus:outline-none focus:border-amber-500"
            >
              <option value="featured">Sort by: Featured</option>
              <option value="bestselling">Sort by: Best Selling</option>
              <option value="newest">Sort by: Newest Drops</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
        <button
          onClick={() => handleCategorySelect('All')}
          className={`px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider shrink-0 transition-all ${
            filters.category === 'All'
              ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
              : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
          }`}
        >
          All Items ({products.length})
        </button>
        {getActiveCategories().map((cat) => (
          <button
            key={cat.slug}
            onClick={() => handleCategorySelect(cat.name)}
            className={`px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider shrink-0 transition-all ${
              filters.category === cat.name
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Desktop Sidebar Filters */}
        <div className="hidden md:block w-64 shrink-0 space-y-6 bg-zinc-950 p-6 border border-zinc-800 rounded-3xl h-fit">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
            <h3 className="font-display font-bold text-sm text-white uppercase tracking-wider flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-amber-400" />
              Filter Catalog
            </h3>
            <button
              onClick={handleClearFilters}
              className="text-[11px] text-amber-400 hover:underline font-semibold"
            >
              Reset
            </button>
          </div>

          {/* Size Filter */}
          <div>
            <label className="text-xs font-bold text-zinc-300 uppercase block mb-3">
              Size
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['All', 'S', 'M', 'L', 'XL', 'XXL'].map((s) => (
                <button
                  key={s}
                  onClick={() => setFilters((prev) => ({ ...prev, size: s }))}
                  className={`py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    filters.size === s
                      ? 'bg-amber-500 border-amber-400 text-black'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div>
            <div className="flex justify-between text-xs font-bold text-zinc-300 uppercase mb-2">
              <span>Price Range</span>
              <span className="text-amber-400">&#8377;{filters.maxPrice}</span>
            </div>
            <input
              type="range"
              min="1000"
              max="6000"
              step="100"
              value={filters.maxPrice}
              onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: Number(e.target.value) }))}
              className="w-full accent-amber-500 bg-zinc-800 h-1.5 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-zinc-500 mt-1">
              <span>&#8377;1,000</span>
              <span>&#8377;6,000</span>
            </div>
          </div>
        </div>

        {/* Product Grid Area */}
        <div className="flex-grow">
          <div className="flex items-center justify-between mb-4 text-xs text-zinc-400">
            <span>
              Showing <strong className="text-white">{filteredProducts.length}</strong> streetwear items
            </span>
            {(filters.category !== 'All' || filters.searchQuery || filters.size !== 'All') && (
              <button onClick={handleClearFilters} className="text-amber-400 hover:underline">
                Clear active filters
              </button>
            )}
          </div>

          <ProductGrid products={filteredProducts} />
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-xs bg-zinc-950 p-6 h-full border-l border-zinc-800 overflow-y-auto flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-zinc-800 mb-6">
                <h3 className="font-display font-bold text-base text-white uppercase">Filter Catalog</h3>
                <button onClick={() => setMobileFilterOpen(false)} className="p-1 text-zinc-400 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Category */}
              <div className="mb-6">
                <label className="text-xs font-bold text-amber-400 uppercase block mb-3">Category</label>
                <div className="space-y-2">
                  {['All', ...getActiveCategories().map((c) => c.name)].map((c) => (
                    <button
                      key={c}
                      onClick={() => handleCategorySelect(c)}
                      className={`w-full text-left py-2 px-3 rounded-xl text-xs font-bold transition-colors ${
                        filters.category === c ? 'bg-amber-500 text-black' : 'text-zinc-300 hover:bg-zinc-900'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size */}
              <div className="mb-6">
                <label className="text-xs font-bold text-amber-400 uppercase block mb-3">Size</label>
                <div className="grid grid-cols-3 gap-2">
                  {['All', 'S', 'M', 'L', 'XL', 'XXL'].map((s) => (
                    <button
                      key={s}
                      onClick={() => setFilters((prev) => ({ ...prev, size: s }))}
                      className={`py-2 rounded-xl text-xs font-bold border ${
                        filters.size === s ? 'bg-amber-500 border-amber-400 text-black' : 'bg-zinc-900 border-zinc-800 text-zinc-300'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => setMobileFilterOpen(false)}
              className="w-full py-3.5 bg-amber-500 text-black font-extrabold text-xs uppercase rounded-2xl"
            >
              Apply Filters ({filteredProducts.length})
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
