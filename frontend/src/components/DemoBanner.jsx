import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Sparkles, UserCheck, Shield, ShoppingBag } from 'lucide-react';

export default function DemoBanner() {
  const { user, role, demoLogin, logout } = useAuth();

  return (
    <div className="bg-gradient-to-r from-forest-900 via-forest-800 to-forest-900 text-amber-200 text-xs py-2 px-4 shadow-inner border-b border-forest-700/60 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2 font-medium">
          <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400 animate-pulse" />
            SIH26033 Evaluation Demo Mode
          </span>
          <span className="hidden md:inline text-slate-300">
            Current Session: <strong className="text-white capitalize">{user ? `${user.name} (${role})` : 'Guest Visitor'}</strong>
          </span>
        </div>

        <div className="flex items-center flex-wrap gap-1.5 sm:gap-2">
          <span className="text-slate-400 hidden lg:inline mr-1">Switch Persona:</span>
          
          <button
            onClick={() => demoLogin('farmer')}
            className={`px-2.5 py-1 rounded transition-all flex items-center gap-1 font-medium ${
              role === 'farmer'
                ? 'bg-leaf-500 text-white font-bold ring-2 ring-leaf-300'
                : 'bg-forest-700/80 hover:bg-forest-600 text-slate-200'
            }`}
            title="Log in as Ramesh Patil (Nashik Farmer)"
          >
            <UserCheck className="w-3.5 h-3.5 text-emerald-300" />
            Demo Farmer
          </button>

          <button
            onClick={() => demoLogin('consumer')}
            className={`px-2.5 py-1 rounded transition-all flex items-center gap-1 font-medium ${
              role === 'consumer'
                ? 'bg-leaf-500 text-white font-bold ring-2 ring-leaf-300'
                : 'bg-forest-700/80 hover:bg-forest-600 text-slate-200'
            }`}
            title="Log in as Priya Sharma (Consumer)"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-sky-300" />
            Demo Consumer
          </button>

          <button
            onClick={() => demoLogin('admin')}
            className={`px-2.5 py-1 rounded transition-all flex items-center gap-1 font-medium ${
              role === 'admin'
                ? 'bg-amber-600 text-white font-bold ring-2 ring-amber-300'
                : 'bg-forest-700/80 hover:bg-forest-600 text-slate-200'
            }`}
            title="Log in as Rajesh Sharma (Admin)"
          >
            <Shield className="w-3.5 h-3.5 text-amber-300" />
            Demo Admin
          </button>

          {user && (
            <button
              onClick={logout}
              className="text-slate-400 hover:text-rose-300 underline pl-1 ml-1"
            >
              Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
