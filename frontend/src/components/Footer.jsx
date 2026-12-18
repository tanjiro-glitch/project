import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Phone, ShieldCheck, Heart, ExternalLink, HelpCircle, FileText } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-forest-900 text-slate-300 pt-16 pb-12 border-t border-forest-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-forest-800/80">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-leaf-500 flex items-center justify-center text-white shadow-md">
                <Sprout className="w-6 h-6 text-emerald-100" />
              </div>
              <span className="font-extrabold text-2xl text-white tracking-tight">
                FarmDirect
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Smart India Hackathon project addressing <strong>SIH26033</strong>: Eliminating predatory supply chain middlemen to double farmer earnings while delivering 100% fresh, unadulterated produce directly to households and bulk kitchens.
            </p>
            <div className="pt-2 flex items-center gap-3 text-xs text-emerald-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Verified Farmers • Transparent APMC Mandi Benchmarks</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm uppercase tracking-wider">
              Marketplace
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/marketplace" className="hover:text-emerald-300 transition-colors">Browse Crops</Link></li>
              <li><Link to="/transparency" className="hover:text-emerald-300 transition-colors">Price Transparency</Link></li>
              <li><Link to="/group-buy" className="hover:text-emerald-300 transition-colors">Community Group Buy</Link></li>
              <li><Link to="/calculator" className="hover:text-emerald-300 transition-colors">Farmer Calculator</Link></li>
              <li><Link to="/about" className="hover:text-emerald-300 transition-colors">How It Works</Link></li>
            </ul>
          </div>

          {/* User Portals */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm uppercase tracking-wider">
              Portals
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/farmer/dashboard" className="hover:text-emerald-300 transition-colors">Farmer Command Center</Link></li>
              <li><Link to="/consumer/dashboard" className="hover:text-emerald-300 transition-colors">Consumer Orders</Link></li>
              <li><Link to="/admin/dashboard" className="hover:text-emerald-300 transition-colors">State Admin Portal</Link></li>
              <li><Link to="/register" className="hover:text-emerald-300 transition-colors">Join as Farmer</Link></li>
              <li><Link to="/contact" className="hover:text-emerald-300 transition-colors">Grievance / Support</Link></li>
            </ul>
          </div>

          {/* Farmer Helpline & Assistance */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm uppercase tracking-wider">
              Kisan Helpline
            </h4>
            <div className="bg-forest-800/80 p-3.5 rounded-xl border border-forest-700/60 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-amber-300 font-bold">
                <Phone className="w-4 h-4" />
                <span>Toll-Free Helpline</span>
              </div>
              <p className="text-white text-base font-extrabold tracking-wide">
                1800-180-1551
              </p>
              <p className="text-slate-400 text-[11px]">
                Available 24/7 in 22 regional Indian languages for crop listing assistance.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>
            © 2026 FarmDirect — Direct from Farm to Home. Developed for Smart India Hackathon (SIH26033).
          </p>
          <div className="flex items-center space-x-6">
            <span className="flex items-center gap-1 text-slate-400">
              Made with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline" /> for Indian Farmers
            </span>
            <Link to="/about" className="hover:text-slate-300 transition-colors">
              Platform Architecture
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
