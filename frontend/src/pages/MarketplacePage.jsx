import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import ProductCard from '../components/ProductCard';
import { useLanguage } from '../context/LanguageContext';
import { 
  Search, 
  Filter, 
  CheckCircle2, 
  ArrowUpDown, 
  Sparkles, 
  SlidersHorizontal,
  RefreshCw,
  PackageX
} from 'lucide-react';

const CATEGORIES = [
  { id: 'all', label: 'All Crops' },
  { id: 'vegetables', label: 'Vegetables' },
  { id: 'fruits', label: 'Fruits' },
  { id: 'grains', label: 'Grains & Millets' },
  { id: 'pulses', label: 'Pulses (Dal)' },
  { id: 'spices', label: 'Spices & Cold-Pressed' }
];

export default function MarketplacePage() {
  const { t } = useLanguage();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [isOrganic, setIsOrganic] = useState(false);
  const [sortBy, setSortBy] = useState('newest');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (category !== 'all') params.category = category;
      if (search.trim()) params.search = search.trim();
      if (isOrganic) params.is_organic = 'true';
      if (sortBy) params.sort = sortBy;

      const res = await api.getProducts(params);
      if (res.success) {
        setProducts(res.products);
      }
    } catch (err) {
      console.error('Error fetching marketplace produce:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [category, isOrganic, sortBy]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-cream-200">
        <div>
          <span className="text-leaf-600 font-extrabold text-xs uppercase tracking-wider">
            Direct Agricultural Marketplace
          </span>
          <h1 className="text-3xl font-extrabold text-forest-900 tracking-tight mt-1">
            Fresh Produce Catalog
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Zero middlemen markups. Direct harvest from verified Indian farm clusters.
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <input
            type="text"
            placeholder={t('searchPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-cream-300 focus:border-leaf-500 focus:ring-2 focus:ring-leaf-200 text-sm bg-white shadow-sm"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
        </form>
      </div>

      {/* Filters & Category Pills */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all shadow-sm ${
                category === cat.id
                  ? 'bg-forest-600 text-white shadow-md'
                  : 'bg-white text-slate-700 hover:bg-cream-100 border border-cream-300'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Extra Filters */}
        <div className="flex items-center gap-3">
          {/* Organic Toggle */}
          <button
            onClick={() => setIsOrganic(!isOrganic)}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border ${
              isOrganic
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-white text-slate-700 border-cream-300 hover:bg-cream-100'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Organic Only</span>
          </button>

          {/* Sort Selector */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-white border border-cream-300 text-slate-700 focus:outline-none focus:border-leaf-500 shadow-sm"
          >
            <option value="newest">Latest Harvest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Farmer Rating</option>
          </select>
        </div>
      </div>

      {/* Results Count & Disclaimer */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span>Showing <strong>{products.length}</strong> farm listings</span>
        <span className="hidden sm:inline bg-amber-50 text-amber-800 px-2 py-0.5 rounded border border-amber-200">
          Transparent Direct Prices: No Mandi Cess or Commission Deducted
        </span>
      </div>

      {/* Produce Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
            <div key={n} className="h-80 bg-white rounded-2xl border border-cream-200 animate-pulse p-4 space-y-4">
              <div className="h-44 bg-slate-100 rounded-xl" />
              <div className="h-4 bg-slate-100 rounded w-3/4" />
              <div className="h-3 bg-slate-100 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-cream-300 p-12 text-center space-y-4 max-w-md mx-auto">
          <div className="w-14 h-14 bg-cream-200 rounded-full flex items-center justify-center mx-auto text-slate-400">
            <PackageX className="w-8 h-8" />
          </div>
          <h3 className="font-extrabold text-lg text-forest-900">No Produce Found</h3>
          <p className="text-xs text-slate-500">
            No active crop listings match your current search or category filter. Try resetting filters.
          </p>
          <button
            onClick={() => { setCategory('all'); setSearch(''); setIsOrganic(false); }}
            className="px-4 py-2 bg-forest-600 text-white rounded-xl text-xs font-bold hover:bg-forest-700"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
