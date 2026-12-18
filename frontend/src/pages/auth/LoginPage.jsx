import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Sprout, Lock, Mail, ArrowRight, Sparkles, UserCheck, ShoppingBag, Shield } from 'lucide-react';

export default function LoginPage() {
  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const redirectAfterLogin = (role) => {
    if (role === 'farmer') navigate('/farmer/dashboard');
    else if (role === 'admin') navigate('/admin/dashboard');
    else navigate('/consumer/dashboard');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await login({ email, password });
      if (res.success) {
        redirectAfterLogin(res.user.role);
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (role) => {
    setError(null);
    setLoading(true);
    try {
      const res = await demoLogin(role);
      if (res.success) {
        redirectAfterLogin(role);
      }
    } catch (err) {
      setError(err.message || 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-6">
      {/* Title */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 bg-forest-600 rounded-2xl flex items-center justify-center text-white mx-auto shadow-md">
          <Sprout className="w-7 h-7 text-emerald-300" />
        </div>
        <h1 className="text-2xl font-extrabold text-forest-900 tracking-tight">
          Sign In to FarmDirect
        </h1>
        <p className="text-xs text-slate-500">
          Direct agricultural marketplace eliminating predatory supply chain intermediaries.
        </p>
      </div>

      {/* Demo Fast Login Box for Hackathon Reviewers */}
      <div className="bg-amber-50 rounded-2xl p-4 border border-amber-300 space-y-2">
        <span className="text-[11px] font-extrabold uppercase text-amber-900 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          SIH26033 Quick Evaluator Demo Logins
        </span>
        <div className="grid grid-cols-3 gap-2 pt-1">
          <button
            type="button"
            onClick={() => handleQuickDemo('farmer')}
            className="py-2 px-2 rounded-xl bg-white hover:bg-forest-50 border border-amber-300 text-[11px] font-bold text-forest-900 flex flex-col items-center gap-1 shadow-sm transition-all"
          >
            <UserCheck className="w-4 h-4 text-leaf-600" />
            <span>Kisan (Farmer)</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemo('consumer')}
            className="py-2 px-2 rounded-xl bg-white hover:bg-sky-50 border border-amber-300 text-[11px] font-bold text-forest-900 flex flex-col items-center gap-1 shadow-sm transition-all"
          >
            <ShoppingBag className="w-4 h-4 text-sky-600" />
            <span>Consumer</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemo('admin')}
            className="py-2 px-2 rounded-xl bg-white hover:bg-amber-100 border border-amber-300 text-[11px] font-bold text-forest-900 flex flex-col items-center gap-1 shadow-sm transition-all"
          >
            <Shield className="w-4 h-4 text-amber-600" />
            <span>Admin</span>
          </button>
        </div>
      </div>

      {/* Login Form */}
      <form onSubmit={handleLogin} className="bg-white rounded-3xl p-6 border border-cream-300 shadow-card space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
          <div className="relative">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. ramesh.patil@farmdirect.in"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-cream-300 text-xs focus:ring-2 focus:ring-forest-500"
            />
            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
          <div className="relative">
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-cream-300 text-xs focus:ring-2 focus:ring-forest-500"
            />
            <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-xl bg-forest-600 hover:bg-forest-700 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2 active:scale-95"
        >
          <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <p className="text-center text-xs text-slate-500 pt-2">
          Don't have an account?{' '}
          <Link to="/register" className="font-bold text-forest-700 hover:underline">
            Register as Farmer or Consumer
          </Link>
        </p>
      </form>
    </div>
  );
}
