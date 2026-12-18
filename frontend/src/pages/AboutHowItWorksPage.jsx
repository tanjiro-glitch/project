import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Sprout, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  TrendingUp, 
  Scale, 
  Layers, 
  Users, 
  Truck, 
  Cpu, 
  Database 
} from 'lucide-react';

export default function AboutHowItWorksPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="bg-leaf-100 text-forest-800 text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider border border-leaf-300">
          Smart India Hackathon 2026 • SIH26033
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-forest-900 tracking-tight">
          Transforming India's Agricultural Value Chain
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          FarmDirect is an open, transparent digital agricultural marketplace that eliminates unnecessary supply chain intermediaries, ensuring fair earnings for farmers and fresh, affordable produce for consumers.
        </p>
      </div>

      {/* The Problem Statement SIH26033 */}
      <div className="bg-white rounded-3xl p-8 sm:p-10 border border-cream-300 shadow-card space-y-6">
        <div className="border-b border-cream-200 pb-4">
          <span className="text-rose-600 font-extrabold text-xs uppercase tracking-wider">
            Problem Identification
          </span>
          <h2 className="text-2xl font-extrabold text-forest-900 mt-1">
            SIH26033: Multiple Intermediaries Reduce Farmers' Earnings & Increase Consumer Prices
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm text-slate-600 leading-relaxed">
          <div className="space-y-3">
            <h3 className="font-extrabold text-forest-900 text-base">The Traditional Supply Chain Crisis</h3>
            <p>
              In India's conventional agricultural trade, freshly harvested produce passes through <strong>3 to 5 layers of intermediaries</strong>—local village aggregators, APMC mandi commission agents (arthiyas), primary wholesalers, secondary urban sub-wholesalers, and neighborhood fruit & vegetable retailers.
            </p>
            <p>
              Each intermediary extracts a commission or trading margin (ranging from 10% to 25%), while produce suffers multiple loading/unloading cycles resulting in <strong>over 25-30% transit spoilage and wastage</strong>.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-extrabold text-forest-900 text-base">The Economic Inequity</h3>
            <p>
              Under this system, the hardworking farmer receives merely <strong>30% to 38%</strong> of what the final urban consumer pays. At the same time, consumers pay <strong>150% to 250% higher prices</strong> for produce that is already 4 to 6 days old.
            </p>
            <p>
              FarmDirect resolves this market friction by establishing a digital marketplace that links verified farmers directly with individual consumers, residential societies, restaurants, and wholesale institutions.
            </p>
          </div>
        </div>
      </div>

      {/* Visual Value Chain Comparison */}
      <div className="space-y-6">
        <h2 className="text-2xl font-extrabold text-forest-900 text-center">
          Supply Chain Architecture: Traditional vs FarmDirect
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Traditional Way */}
          <div className="bg-rose-50/60 rounded-3xl p-6 sm:p-8 border border-rose-200 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-rose-900 text-base">Traditional Agricultural Route</span>
              <span className="bg-rose-200 text-rose-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                5 Intermediaries
              </span>
            </div>

            <div className="space-y-3 text-xs text-rose-950">
              <div className="p-3 bg-white/80 rounded-xl border border-rose-200 flex justify-between">
                <span>1. Farmer sells at Farm Gate:</span>
                <strong>Farmer earns ₹18/kg</strong>
              </div>
              <div className="p-3 bg-white/80 rounded-xl border border-rose-200 flex justify-between text-slate-500">
                <span>2. Village Aggregator + Transport:</span>
                <span>+ ₹4/kg margin</span>
              </div>
              <div className="p-3 bg-white/80 rounded-xl border border-rose-200 flex justify-between text-slate-500">
                <span>3. APMC Mandi Arthiya Commission (6%):</span>
                <span>+ ₹3/kg fee</span>
              </div>
              <div className="p-3 bg-white/80 rounded-xl border border-rose-200 flex justify-between text-slate-500">
                <span>4. City Wholesaler & Storage:</span>
                <span>+ ₹6/kg markup</span>
              </div>
              <div className="p-3 bg-white/80 rounded-xl border border-rose-200 flex justify-between text-slate-500">
                <span>5. Retail Supermarket / Street Vendor:</span>
                <span>+ ₹11/kg markup</span>
              </div>
              <div className="p-3.5 bg-rose-600 text-white rounded-xl flex justify-between font-extrabold text-sm">
                <span>Final Consumer Pays:</span>
                <span>₹42 / kg (Farmer got 38%)</span>
              </div>
            </div>
          </div>

          {/* FarmDirect Model */}
          <div className="bg-emerald-50/80 rounded-3xl p-6 sm:p-8 border-2 border-forest-500 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-forest-900 text-base">FarmDirect Disintermediated Route</span>
              <span className="bg-emerald-200 text-forest-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                Direct Connection
              </span>
            </div>

            <div className="space-y-3 text-xs text-forest-950">
              <div className="p-3 bg-white rounded-xl border border-emerald-300 flex justify-between font-bold">
                <span>1. Farmer Lists on FarmDirect:</span>
                <span className="text-forest-800 text-sm font-extrabold">Farmer earns ₹26/kg (+44% gain!)</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-emerald-200 flex justify-between text-slate-600">
                <span>2. Direct Farm Packaging & Crating:</span>
                <span>+ ₹1.5/kg</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-emerald-200 flex justify-between text-slate-600">
                <span>3. Express Direct Logistics:</span>
                <span>+ ₹2.0/kg</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-emerald-200 flex justify-between text-slate-600">
                <span>4. Minimal Platform Facilitation (2%):</span>
                <span>+ ₹0.5/kg</span>
              </div>
              <div className="p-3 bg-emerald-100 rounded-xl border border-emerald-300 flex justify-between text-emerald-800 font-bold">
                <span>5. Spoilage & Middlemen Elimination:</span>
                <span>₹0 (Zero wasted markup)</span>
              </div>
              <div className="p-3.5 bg-forest-600 text-white rounded-xl flex justify-between font-extrabold text-sm">
                <span>Final Consumer Pays:</span>
                <span>₹30 / kg (Consumer saves 28%!)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Technology Stack Grid */}
      <div className="bg-white rounded-3xl p-8 sm:p-10 border border-cream-300 shadow-soft space-y-6">
        <h2 className="text-2xl font-extrabold text-forest-900 text-center">
          Technology Stack & Architectural Specifications
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-cream-100/60 border border-cream-300 space-y-1">
            <span className="font-extrabold text-forest-900 text-sm block">Frontend</span>
            <p className="text-slate-500">React.js 18 with Vite, Tailwind CSS, Lucide Icons, and Recharts.</p>
          </div>

          <div className="p-4 rounded-2xl bg-cream-100/60 border border-cream-300 space-y-1">
            <span className="font-extrabold text-forest-900 text-sm block">Backend</span>
            <p className="text-slate-500">Node.js Express REST API with JWT Auth and Role-Based Guards.</p>
          </div>

          <div className="p-4 rounded-2xl bg-cream-100/60 border border-cream-300 space-y-1">
            <span className="font-extrabold text-forest-900 text-sm block">Database</span>
            <p className="text-slate-500">MySQL 8.0 schema with zero-configuration portable fallback engine.</p>
          </div>

          <div className="p-4 rounded-2xl bg-cream-100/60 border border-cream-300 space-y-1">
            <span className="font-extrabold text-forest-900 text-sm block">Cartography</span>
            <p className="text-slate-500">Interactive OpenStreetMap Leaflet GIS for verified Indian farm clusters.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
