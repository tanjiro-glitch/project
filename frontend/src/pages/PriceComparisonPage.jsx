import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { 
  Scale, 
  TrendingUp, 
  TrendingDown, 
  ShieldAlert, 
  Coins, 
  Layers, 
  Info,
  CheckCircle2
} from 'lucide-react';

export default function PriceComparisonPage() {
  const [data, setData] = useState([]);
  const [disclaimer, setDisclaimer] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    async function fetchTransparency() {
      try {
        const res = await api.getPriceTransparency();
        if (res.success) {
          setData(res.data);
          setDisclaimer(res.disclaimer);
        }
      } catch (err) {
        console.error('Failed to load price transparency:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchTransparency();
  }, []);

  const filteredData = selectedCategory === 'all'
    ? data
    : data.filter(d => d.category === selectedCategory);

  // Prepare chart dataset
  const chartData = filteredData.slice(0, 6).map(item => ({
    name: item.crop_name,
    'Mandi Baseline': item.mandi_modal_price,
    'FarmDirect Price': item.farmdirect_suggested_price,
    'Retail Supermarket': item.traditional_retail_price
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="border-b border-cream-200 pb-5">
        <div className="flex items-center gap-2 text-leaf-600 font-extrabold text-xs uppercase tracking-wider">
          <Scale className="w-4 h-4" />
          <span>Core Innovation #2: APMC Disparity Analysis</span>
        </div>
        <h1 className="text-3xl font-extrabold text-forest-900 tracking-tight mt-1">
          Price Transparency & Disparity Index
        </h1>
        <p className="text-sm text-slate-500 mt-1 max-w-3xl">
          Visualizing the price gap between what smallholder farmers receive at regional APMC mandis versus what urban households pay at modern retail supermarkets.
        </p>
      </div>

      {/* Official Mandatory Disclaimer Alert */}
      <div className="bg-amber-50 rounded-2xl p-4 border border-amber-300 flex items-start gap-3 text-xs text-amber-900">
        <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <strong className="block font-bold">Standard Agricultural Disclaimer:</strong>
          <p className="mt-0.5 leading-relaxed">
            {disclaimer || 'Traditional retail and APMC mandi values reflect sample reference benchmark data. Actual market rates fluctuate dynamically based on crop grade, moisture levels, weather, season, and regional freight.'}
          </p>
        </div>
      </div>

      {/* Visual Recharts Price Comparison */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-300 shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-base text-forest-900">
              Comparative Price Benchmarks (₹ / kg)
            </h3>
            <p className="text-xs text-slate-500">
              Green represents fair direct farmer earnings, Red shows inflated supermarket retail.
            </p>
          </div>

          <div className="flex gap-2">
            {['all', 'vegetables', 'grains', 'pulses', 'fruits'].map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors ${
                  selectedCategory === cat
                    ? 'bg-forest-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="h-80 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis unit="₹" tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(val) => [`₹${val}/kg`]}
                contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Bar dataKey="Mandi Baseline" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="FarmDirect Price" fill="#2d6a4f" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Retail Supermarket" fill="#dc2626" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Mandi Benchmark Comparison Table */}
      <div className="bg-white rounded-3xl border border-cream-300 shadow-card overflow-hidden space-y-0">
        <div className="p-6 border-b border-cream-200">
          <h3 className="font-extrabold text-base text-forest-900">
            APMC Benchmark & Value Realization Table
          </h3>
          <p className="text-xs text-slate-500">
            Real data comparison across major Indian mandis (Lasalgaon, Azadpur, Khanna, Haldwani, Vashi).
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-cream-100/80 text-forest-900 font-extrabold border-b border-cream-300">
              <tr>
                <th className="py-3 px-4">Crop Name</th>
                <th className="py-3 px-4">Benchmark Mandi</th>
                <th className="py-3 px-4">APMC Rate (₹/kg)</th>
                <th className="py-3 px-4 bg-emerald-50 text-forest-800">FarmDirect Price</th>
                <th className="py-3 px-4">Retail MRP</th>
                <th className="py-3 px-4 text-leaf-700">Farmer Extra Gain</th>
                <th className="py-3 px-4 text-emerald-700">Consumer Savings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-200">
              {filteredData.map(item => (
                <tr key={item.id} className="hover:bg-cream-50/60 transition-colors">
                  <td className="py-3 px-4 font-bold text-forest-900">{item.crop_name}</td>
                  <td className="py-3 px-4 text-slate-500">{item.mandi_name} ({item.district})</td>
                  <td className="py-3 px-4 font-medium text-slate-600">₹{item.mandi_modal_price}</td>
                  <td className="py-3 px-4 font-extrabold text-forest-800 bg-emerald-50/50">
                    ₹{item.farmdirect_suggested_price}
                  </td>
                  <td className="py-3 px-4 font-semibold text-rose-600 line-through">
                    ₹{item.traditional_retail_price}
                  </td>
                  <td className="py-3 px-4 font-bold text-leaf-700">
                    +₹{item.farmer_extra_earnings_per_kg} ({item.farmer_uplift_pct}%)
                  </td>
                  <td className="py-3 px-4 font-bold text-emerald-700">
                    -₹{item.consumer_savings_per_kg} ({item.consumer_savings_pct}%)
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
