import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { 
  Sprout, 
  ShoppingCart, 
  Globe, 
  Wifi, 
  WifiOff, 
  User, 
  LayoutDashboard, 
  LogOut, 
  Menu, 
  X, 
  Calculator, 
  BarChart3, 
  Users, 
  Info 
} from 'lucide-react';

export default function Navbar() {
  const { user, role, logout } = useAuth();
  const { cartCount } = useCart();
  const { language, toggleLanguage, isLowBandwidth, toggleLowBandwidth, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const getDashboardPath = () => {
    if (role === 'farmer') return '/farmer/dashboard';
    if (role === 'admin') return '/admin/dashboard';
    return '/consumer/dashboard';
  };

  const navLinks = [
    { name: t('navMarket'), path: '/marketplace' },
    { name: t('navTransparency'), path: '/transparency' },
    { name: t('navCalculator'), path: '/calculator' },
    { name: t('navGroupBuy'), path: '/group-buy' },
    { name: t('navHowItWorks'), path: '/about' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-cream-300 shadow-sm transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-11 h-11 rounded-xl bg-forest-600 flex items-center justify-center text-white shadow-md group-hover:bg-leaf-600 transition-colors">
              <Sprout className="w-7 h-7 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xl tracking-tight text-forest-900 group-hover:text-forest-700">
                  FarmDirect
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-leaf-100 text-forest-700 px-1.5 py-0.5 rounded border border-leaf-300">
                  SIH26033
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                {t('tagline')}
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  isActive(link.path)
                    ? 'bg-leaf-100 text-forest-800'
                    : 'text-slate-700 hover:text-forest-600 hover:bg-cream-100'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Right Action Controls */}
          <div className="hidden sm:flex items-center space-x-2 md:space-x-3">
            {/* Low-Bandwidth Mode Button */}
            <button
              onClick={toggleLowBandwidth}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors border ${
                isLowBandwidth
                  ? 'bg-amber-100 text-amber-900 border-amber-300 shadow-sm'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
              title="Toggle low bandwidth mode for 2G/3G mobile networks"
            >
              {isLowBandwidth ? <WifiOff className="w-3.5 h-3.5 text-amber-700" /> : <Wifi className="w-3.5 h-3.5 text-slate-500" />}
              <span>{isLowBandwidth ? 'Lite: ON' : 'Lite Mode'}</span>
            </button>

            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold border border-slate-200 bg-white hover:bg-slate-50 text-forest-700 flex items-center gap-1.5 transition-colors shadow-sm"
              title="Switch language between English and Hindi"
            >
              <Globe className="w-3.5 h-3.5 text-forest-600" />
              <span>{language === 'en' ? 'हिन्दी' : 'English'}</span>
            </button>

            {/* Cart Button */}
            <Link
              to="/cart"
              className="relative p-2.5 rounded-xl text-forest-800 hover:bg-cream-200 transition-colors"
              title={t('navCart')}
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-leaf-500 text-white font-extrabold text-[11px] w-5 h-5 rounded-full flex items-center justify-center shadow-md animate-bounce">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Auth / Dashboard */}
            {user ? (
              <div className="flex items-center space-x-2 pl-2 border-l border-slate-200">
                <Link
                  to={getDashboardPath()}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-forest-600 hover:bg-forest-700 text-white text-xs font-bold shadow-sm transition-all"
                >
                  <LayoutDashboard className="w-4 h-4 text-emerald-300" />
                  <span className="capitalize">{role} Dashboard</span>
                </Link>
                <button
                  onClick={logout}
                  className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2 pl-2 border-l border-slate-200">
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-xl text-xs font-bold text-forest-800 hover:bg-cream-200 transition-colors"
                >
                  {t('navLogin')}
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl bg-forest-600 hover:bg-forest-700 text-white text-xs font-bold shadow-sm transition-all"
                >
                  {t('navRegister')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <div className="flex sm:hidden items-center space-x-2">
            <Link to="/cart" className="relative p-2 text-forest-800">
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-leaf-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-700 hover:bg-cream-200"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-cream-300 bg-white px-4 pt-3 pb-6 space-y-3 shadow-lg">
          <div className="grid grid-cols-2 gap-2 mb-3">
            <button
              onClick={toggleLanguage}
              className="py-2 px-3 rounded-lg border border-slate-200 text-xs font-bold text-center text-forest-700 flex items-center justify-center gap-1.5"
            >
              <Globe className="w-4 h-4" />
              <span>{language === 'en' ? 'हिन्दी' : 'English'}</span>
            </button>
            <button
              onClick={toggleLowBandwidth}
              className={`py-2 px-3 rounded-lg text-xs font-bold text-center flex items-center justify-center gap-1.5 border ${
                isLowBandwidth ? 'bg-amber-100 text-amber-900 border-amber-300' : 'border-slate-200 text-slate-700'
              }`}
            >
              {isLowBandwidth ? <WifiOff className="w-4 h-4" /> : <Wifi className="w-4 h-4" />}
              <span>{isLowBandwidth ? 'Lite: ON' : 'Lite Mode'}</span>
            </button>
          </div>

          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-base font-semibold text-slate-800 hover:bg-cream-100"
            >
              {link.name}
            </Link>
          ))}

          <div className="pt-3 border-t border-cream-200 space-y-2">
            {user ? (
              <>
                <Link
                  to={getDashboardPath()}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full py-2.5 px-4 rounded-xl bg-forest-600 text-white font-bold text-center text-sm"
                >
                  Go to {role} Dashboard
                </Link>
                <button
                  onClick={() => { logout(); setMobileMenuOpen(false); }}
                  className="block w-full py-2 px-4 rounded-xl border border-rose-200 text-rose-600 font-semibold text-center text-sm"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-4 rounded-xl border border-slate-200 text-forest-800 font-bold text-center text-sm"
                >
                  {t('navLogin')}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-4 rounded-xl bg-forest-600 text-white font-bold text-center text-sm"
                >
                  {t('navRegister')}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
