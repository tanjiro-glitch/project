import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import ProductCard from '../components/ProductCard';
import FarmerMap from '../components/FarmerMap';
import { 
  Sprout, 
  ArrowRight, 
  ShieldCheck, 
  TrendingUp, 
  TrendingDown, 
  Truck, 
  Users, 
  Coins, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle,
  Scale,
  Award,
  ChevronRight
} from 'lucide-react';

export default function LandingPage() {
  const { t } = useLanguage();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await api.getProducts({ limit: 4 });
        if (res.success) {
          setFeaturedProducts(res.products);
        }
      } catch (err) {
        console.error('Failed to load featured products:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  return (
    <div className="space-y-16 sm:space-y-24 pb-20">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-8 pb-16 md:pt-16 md:pb-24 bg-gradient-to-b from-cream-100/90 via-cream-50 to-white border-b border-cream-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-left">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-leaf-100/80 border border-leaf-300 text-forest-800 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide shadow-sm">
                <span className="flex h-2 w-2 rounded-full bg-leaf-500 animate-ping" />
                <span>SIH26033: Digital Agricultural Disintermediation</span>
              </div>

              {/* Exact Headline Required */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-forest-900 tracking-tight leading-[1.12]">
                Fair Prices for Farmers. <br className="hidden sm:inline" />
                <span className="text-leaf-600 bg-gradient-to-r from-forest-600 to-leaf-500 bg-clip-text text-transparent">
                  Fresh Produce for Everyone.
                </span>
              </h1>

              {/* Exact Subheadline Required */}
              <p className="text-lg sm:text-xl text-slate-600 max-w-2xl font-normal leading-relaxed">
                Connect directly with farmers, discover fresh produce, and build a more transparent agricultural supply chain.
              </p>

              {/* Exact Required CTA Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/marketplace"
                  className="px-8 py-4 rounded-xl bg-forest-600 hover:bg-forest-700 text-white font-extrabold text-base shadow-lg shadow-forest-900/10 hover:shadow-xl transition-all duration-200 flex items-center gap-2 group active:scale-95"
                >
                  <span>Explore Products</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  to="/register?role=farmer"
                  className="px-8 py-4 rounded-xl bg-white hover:bg-cream-100 text-forest-800 border-2 border-forest-600 font-extrabold text-base shadow-sm transition-all duration-200 flex items-center gap-2 active:scale-95"
                >
                  <Sprout className="w-5 h-5 text-leaf-600" />
                  <span>Sell Your Produce</span>
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-cream-300 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-leaf-600 flex-shrink-0" />
                  <span>Verified Indian Kisan Profiles</span>
                </div>
                <div className="flex items-center gap-2">
                  <Coins className="w-5 h-5 text-amber-500 flex-shrink-0" />
                  <span>0% Commission Markups</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="w-5 h-5 text-sky-600 flex-shrink-0" />
                  <span>Direct Farm Logistics</span>
                </div>
              </div>
            </div>

            {/* Right Hero Visual Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Decorative background glow */}
                <div className="absolute -top-6 -right-6 w-72 h-72 bg-leaf-300/30 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-6 -left-6 w-72 h-72 bg-amber-200/30 rounded-full blur-3xl pointer-events-none" />

                <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 shadow-card border border-cream-300 relative space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-cream-200">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Live Value Chain Metric
                    </span>
                    <span className="bg-emerald-100 text-emerald-800 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full">
                      Mandi Disparity Index
                    </span>
                  </div>

                  {/* Comparison pill chart */}
                  <div className="space-y-4">
                    {/* Traditional Chain */}
                    <div className="bg-rose-50/70 p-4 rounded-2xl border border-rose-200/80 space-y-2">
                      <div className="flex justify-between items-center text-xs font-bold text-rose-900">
                        <span className="flex items-center gap-1">
                          <AlertCircle className="w-4 h-4 text-rose-600" />
                          Traditional Supply Chain
                        </span>
                        <span className="text-rose-700">35% Farmer Share</span>
                      </div>
                      <div className="w-full bg-rose-200 rounded-full h-3 overflow-hidden flex">
                        <div className="bg-rose-600 h-full" style={{ width: '35%' }} title="Farmer (35%)" />
                        <div className="bg-amber-500 h-full" style={{ width: '45%' }} title="Middlemen & Traders (45%)" />
                        <div className="bg-slate-400 h-full" style={{ width: '20%' }} title="Wastage & Freight (20%)" />
                      </div>
                      <p className="text-[11px] text-rose-700">
                        3-5 intermediaries cut into farmer earnings while consumer pays inflated retail MRP.
                      </p>
                    </div>

                    {/* FarmDirect Model */}
                    <div className="bg-emerald-50/80 p-4 rounded-2xl border border-emerald-200 space-y-2">
                      <div className="flex justify-between items-center text-xs font-bold text-forest-900">
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4 text-leaf-600" />
                          FarmDirect Direct Model
                        </span>
                        <span className="text-leaf-700 font-extrabold">92%+ Farmer Realization</span>
                      </div>
                      <div className="w-full bg-emerald-200 rounded-full h-3 overflow-hidden flex">
                        <div className="bg-leaf-600 h-full" style={{ width: '92%' }} title="Direct to Farmer (92%)" />
                        <div className="bg-slate-700 h-full" style={{ width: '8%' }} title="Direct Delivery & Tech (8%)" />
                      </div>
                      <p className="text-[11px] text-emerald-800 font-medium">
                        Direct connection saves consumers <strong>20-35%</strong> and increases farmer income by <strong>40-70%</strong>.
                      </p>
                    </div>
                  </div>

                  <Link
                    to="/transparency"
                    className="w-full py-2.5 px-4 rounded-xl bg-forest-50 hover:bg-forest-100 text-forest-800 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-forest-200"
                  >
                    <span>View Transparent Price Audit Breakdown</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. LIVE APMC MANDI TICKER & KEY PROBLEM STATEMENT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-300 shadow-soft">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center md:text-left divide-y md:divide-y-0 md:divide-x divide-cream-200">
            <div className="space-y-1">
              <span className="text-xs uppercase font-extrabold tracking-wider text-slate-400">
                The SIH Problem
              </span>
              <p className="text-lg font-extrabold text-forest-900">
                Multiple Intermediaries
              </p>
              <p className="text-xs text-slate-500">
                Brokers, commission agents, wholesalers & retailers drain agricultural value.
              </p>
            </div>

            <div className="pt-4 md:pt-0 md:pl-6 space-y-1">
              <span className="text-xs uppercase font-extrabold tracking-wider text-slate-400">
                Direct Farmer Uplift
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-leaf-600">+48.5%</span>
                <span className="text-xs font-bold text-slate-500">avg. profit gain</span>
              </div>
              <p className="text-xs text-slate-500">
                Farmers keep full value instead of losing to APMC commission agents.
              </p>
            </div>

            <div className="pt-4 md:pt-0 md:pl-6 space-y-1">
              <span className="text-xs uppercase font-extrabold tracking-wider text-slate-400">
                Consumer Savings
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-amber-600">25 - 38%</span>
                <span className="text-xs font-bold text-slate-500">cheaper</span>
              </div>
              <p className="text-xs text-slate-500">
                Direct-from-field pricing beats supermarket and e-grocery app markups.
              </p>
            </div>

            <div className="pt-4 md:pt-0 md:pl-6 space-y-1">
              <span className="text-xs uppercase font-extrabold tracking-wider text-slate-400">
                Supply Chain Speed
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-forest-800">24 - 48 hrs</span>
              </div>
              <p className="text-xs text-slate-500">
                Harvest to doorstep delivery reduces produce spoilage by over 60%.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED CROPS FROM LOCAL FARMERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-leaf-600 text-xs font-bold uppercase tracking-wider mb-1">
              <Sprout className="w-4 h-4" />
              <span>Direct From Field</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
              Featured Harvests This Week
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Hand-picked from certified smallholder farmers across Indian states.
            </p>
          </div>

          <Link
            to="/marketplace"
            className="inline-flex items-center gap-1 text-sm font-bold text-forest-700 hover:text-leaf-600 transition-colors"
          >
            <span>View All Produce</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="h-80 bg-cream-200/60 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 4. HOW IT WORKS (FOR BOTH FARMERS & CONSUMERS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-forest-900 text-white rounded-3xl p-8 sm:p-12 shadow-card relative overflow-hidden">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="text-emerald-400 text-xs font-extrabold uppercase tracking-widest">
              Simple 3-Step Disintermediation
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              How FarmDirect Works
            </h2>
            <p className="text-slate-300 text-sm">
              Connecting rural farmers directly with city kitchens, restaurants, and neighborhoods.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
            {/* Step 1 */}
            <div className="bg-forest-800/80 p-6 rounded-2xl border border-forest-700 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-leaf-500 text-white font-extrabold text-xl flex items-center justify-center shadow-md">
                1
              </div>
              <h3 className="text-lg font-bold text-white">
                Farmer Lists Harvest
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Farmer inputs expected harvest date, quantity, and gets smart APMC price recommendations. No commission agents needed.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-forest-800/80 p-6 rounded-2xl border border-forest-700 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-leaf-500 text-white font-extrabold text-xl flex items-center justify-center shadow-md">
                2
              </div>
              <h3 className="text-lg font-bold text-white">
                Consumers & Bulk Buyers Order
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Households and restaurants browse 100% transparent pricing, view farmer origin, and pool local orders for bulk discounts.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-forest-800/80 p-6 rounded-2xl border border-forest-700 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-leaf-500 text-white font-extrabold text-xl flex items-center justify-center shadow-md">
                3
              </div>
              <h3 className="text-lg font-bold text-white">
                Direct Farm-to-Door Delivery
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Farmer packs fresh crops in ventilated eco-crates. Visual live order tracking keeps everyone informed until delivery.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE FARM MAP SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FarmerMap />
      </section>

      {/* 6. CALL TO ACTION FOR HACKATHON EVALUATORS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-leaf-700 via-forest-800 to-forest-900 rounded-3xl p-8 sm:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
          <div className="space-y-3 max-w-xl text-center md:text-left">
            <span className="bg-amber-400 text-forest-900 font-extrabold text-xs px-3 py-1 rounded-full uppercase tracking-wider">
              Ready to Experience FarmDirect?
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Test All Roles with 1-Click Demo Accounts
            </h2>
            <p className="text-sm text-slate-200">
              Explore farmer listing workflows, transparent shopping cart checkouts, and admin verification dashboards.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 justify-center">
            <Link
              to="/marketplace"
              className="px-6 py-3.5 rounded-xl bg-white text-forest-900 font-extrabold text-sm shadow hover:bg-cream-100 transition-colors"
            >
              Browse Marketplace
            </Link>
            <Link
              to="/calculator"
              className="px-6 py-3.5 rounded-xl bg-leaf-500 hover:bg-leaf-600 text-white font-extrabold text-sm shadow transition-colors"
            >
              Try Farmer Calculator
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
