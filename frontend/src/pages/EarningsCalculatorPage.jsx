import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  Calculator, 
  TrendingUp, 
  Sparkles, 
  Scale, 
  Coins, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck,
  Zap,
  Info
} from 'lucide-react';

export default function EarningsCalculatorPage() {
  const [cropName, setCropName] = useState('Red Onion');
  const [quantityKg, setQuantityKg] = useState(2500);
  const [mandiRate, setMandiRate] = useState(18);
  const [directRate, setDirectRate] = useState(26);
  const [packCost, setPackCost] = useState(1.5);
  const [freightCost, setFreightCost] = useState(2.0);

  const [calculation, setCalculation] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [recommending, setRecommending] = useState(false);

  // Trigger calculation whenever inputs change
  useEffect(() => {
    async function calculate() {
      try {
        const res = await api.calculateEarnings({
          crop_name: cropName,
          quantity_kg: quantityKg,
          traditional_mandi_rate: mandiRate,
          proposed_direct_rate: directRate,
          packaging_cost_per_kg: packCost,
          freight_cost_per_kg: freightCost
        });
        if (res.success) {
          setCalculation(res.simulation);
        }
      } catch (err) {
        console.error('Calculation error:', err);
      }
    }
    calculate();
  }, [cropName, quantityKg, mandiRate, directRate, packCost, freightCost]);

  // Fetch Smart Price Recommendation
  const fetchSmartRecommendation = async () => {
    setRecommending(true);
    try {
      const res = await api.getRecommendedPrice({
        crop_name: cropName,
        category: 'vegetables',
        state: 'Maharashtra',
        grade: 'A'
      });
      if (res.success) {
        setRecommendation(res.recommendation);
        setDirectRate(res.recommendation.suggested_selling_price);
        setMandiRate(res.reference_mandi_modal_price);
      }
    } catch (err) {
      console.error('Price advisor error:', err);
    } finally {
      setRecommending(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="border-b border-cream-200 pb-5">
        <div className="flex items-center gap-2 text-leaf-600 font-extrabold text-xs uppercase tracking-wider">
          <Calculator className="w-4 h-4" />
          <span>Core Innovation #3 & #4: Financial Simulation</span>
        </div>
        <h1 className="text-3xl font-extrabold text-forest-900 tracking-tight mt-1">
          Farmer Earnings & Profit Uplift Calculator
        </h1>
        <p className="text-sm text-slate-500 mt-1 max-w-3xl">
          Simulate the financial difference between selling produce to traditional mandi commission agents versus selling directly on FarmDirect.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Input Form Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-soft space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-forest-900">
                Harvest Parameters
              </h3>
              <button
                type="button"
                onClick={fetchSmartRecommendation}
                disabled={recommending}
                className="bg-leaf-100 hover:bg-leaf-200 text-forest-800 text-xs font-bold px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1.5 border border-leaf-300"
                title="Auto-fetch suggested selling price from APMC data"
              >
                <Zap className="w-3.5 h-3.5 text-leaf-600" />
                <span>{recommending ? 'Advising...' : 'AI Price Advisor'}</span>
              </button>
            </div>

            {/* Crop Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Crop Variety</label>
              <select
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-cream-300 text-xs bg-white font-bold text-forest-900"
              >
                <option value="Red Onion">Nashik Red Onion</option>
                <option value="Tomato Desi">Desi Vine Tomatoes</option>
                <option value="Sharbati Wheat">MP Sharbati Wheat</option>
                <option value="Mustard Seed / Oil">Kachi Ghani Mustard</option>
                <option value="Rajma (Hill)">Himalayan Red Rajma</option>
                <option value="Green Capsicum">Green Bell Pepper</option>
              </select>
            </div>

            {/* Quantity Slider */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-bold text-slate-700">Harvest Volume:</span>
                <span className="font-extrabold text-forest-900">{quantityKg} kg ({quantityKg / 100} quintals)</span>
              </div>
              <input
                type="range"
                min="100"
                max="10000"
                step="100"
                value={quantityKg}
                onChange={(e) => setQuantityKg(parseInt(e.target.value))}
                className="w-full accent-forest-600 cursor-pointer"
              />
            </div>

            {/* Current Mandi Rate Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Traditional Mandi Rate Received (₹/kg)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs text-slate-400 font-bold">₹</span>
                <input
                  type="number"
                  step="0.5"
                  value={mandiRate}
                  onChange={(e) => setMandiRate(parseFloat(e.target.value) || 0)}
                  className="w-full pl-7 pr-3 py-2 rounded-xl border border-cream-300 text-xs font-bold text-slate-800"
                />
              </div>
              <span className="text-[10px] text-slate-400">Rate paid by local APMC trader / arthiya</span>
            </div>

            {/* Proposed Direct Rate Input */}
            <div>
              <label className="block text-xs font-bold text-forest-800 mb-1">
                Proposed Direct FarmDirect Selling Rate (₹/kg)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs text-leaf-600 font-bold">₹</span>
                <input
                  type="number"
                  step="0.5"
                  value={directRate}
                  onChange={(e) => setDirectRate(parseFloat(e.target.value) || 0)}
                  className="w-full pl-7 pr-3 py-2 rounded-xl border-2 border-forest-500 text-xs font-extrabold text-forest-900 bg-forest-50/20"
                />
              </div>
              <span className="text-[10px] text-emerald-700 font-medium">Your chosen direct selling price</span>
            </div>

            {/* Logistics Cost Sliders */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-cream-200">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Packaging (₹/kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={packCost}
                  onChange={(e) => setPackCost(parseFloat(e.target.value) || 0)}
                  className="w-full p-2 rounded-lg border border-cream-300 text-xs text-slate-700"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Freight (₹/kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={freightCost}
                  onChange={(e) => setFreightCost(parseFloat(e.target.value) || 0)}
                  className="w-full p-2 rounded-lg border border-cream-300 text-xs text-slate-700"
                />
              </div>
            </div>
          </div>

          {/* AI Price Recommendation Notice (if triggered) */}
          {recommendation && (
            <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-300 space-y-2 text-xs">
              <div className="flex items-center gap-1.5 font-extrabold text-forest-900">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>Smart Price Advisor Analysis</span>
              </div>
              <p className="text-slate-700 leading-relaxed">
                {recommendation.pricing_rationale}
              </p>
              <div className="flex justify-between items-center text-[11px] font-bold text-emerald-800 pt-1 border-t border-emerald-200">
                <span>Safe Floor Price: ₹{recommendation.min_floor_price}/kg</span>
                <span>Max Ceiling: ₹{recommendation.max_ceiling_price}/kg</span>
              </div>
            </div>
          )}
        </div>

        {/* Right: Comparative Financial Breakdown */}
        <div className="lg:col-span-7 space-y-6">
          {calculation && (
            <>
              {/* Grand Uplift Card */}
              <div className="bg-gradient-to-r from-forest-800 to-forest-900 text-white rounded-3xl p-6 sm:p-8 shadow-card space-y-3 relative overflow-hidden">
                <span className="text-emerald-400 font-extrabold text-xs uppercase tracking-wider">
                  Total Projected Net Profit Gain
                </span>
                <div className="flex items-baseline gap-3">
                  <span className="text-4xl sm:text-5xl font-extrabold text-white">
                    +₹{calculation.profit_uplift.additional_profit_inr?.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xl sm:text-2xl font-bold text-amber-300">
                    (+{calculation.profit_uplift.percentage_gain}%)
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  By cutting out intermediaries on {quantityKg} kg of {cropName}, you take home an extra <strong>₹{calculation.profit_uplift.extra_earnings_per_kg} per kilogram</strong>!
                </p>
              </div>

              {/* Side-by-Side Economics Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Traditional Mandi */}
                <div className="bg-white rounded-2xl p-5 border border-rose-200 shadow-soft space-y-3">
                  <span className="text-xs font-extrabold uppercase text-rose-700 block">
                    Traditional Mandi System
                  </span>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Gross Sales ({quantityKg} kg @ ₹{mandiRate}):</span>
                      <span className="font-bold">₹{calculation.traditional.gross_revenue?.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="flex justify-between text-rose-600">
                      <span>- Mandi Arthiya Commission (6%):</span>
                      <span>-₹{calculation.traditional.agent_commission?.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="flex justify-between text-rose-600">
                      <span>- Hamali & Weight Cut (5%):</span>
                      <span>-₹{calculation.traditional.mandi_charges_hamali?.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                      <span className="font-bold text-slate-800">Net Take-Home:</span>
                      <span className="text-xl font-extrabold text-rose-700">
                        ₹{calculation.traditional.net_earnings?.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* FarmDirect Model */}
                <div className="bg-white rounded-2xl p-5 border-2 border-forest-500 shadow-soft space-y-3">
                  <span className="text-xs font-extrabold uppercase text-leaf-700 block">
                    FarmDirect Disintermediation
                  </span>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Gross Direct ({quantityKg} kg @ ₹{directRate}):</span>
                      <span className="font-bold">₹{calculation.farmdirect.gross_revenue?.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="flex justify-between text-slate-500">
                      <span>- Packaging & Crating:</span>
                      <span>-₹{calculation.farmdirect.packaging_cost?.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="flex justify-between text-slate-500">
                      <span>- Direct Freight:</span>
                      <span>-₹{calculation.farmdirect.freight_cost?.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="flex justify-between text-slate-500">
                      <span>- Platform Facilitation (2%):</span>
                      <span>-₹{calculation.farmdirect.platform_fee_2pct?.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                      <span className="font-bold text-forest-900">Net Take-Home:</span>
                      <span className="text-xl font-extrabold text-forest-800">
                        ₹{calculation.farmdirect.net_earnings?.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
