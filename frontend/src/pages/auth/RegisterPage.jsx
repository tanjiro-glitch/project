import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Sprout, User, ShoppingBag, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [role, setRole] = useState(searchParams.get('role') === 'farmer' ? 'farmer' : 'consumer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  // Farmer specific fields
  const [farmName, setFarmName] = useState('');
  const [village, setVillage] = useState('');
  const [district, setDistrict] = useState('Nashik');
  const [state, setState] = useState('Maharashtra');
  const [pincode, setPincode] = useState('422306');
  const [farmSize, setFarmSize] = useState('10');
  const [farmingType, setFarmingType] = useState('organic');
  const [certNumber, setCertNumber] = useState('');

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchParams.get('role') === 'farmer') {
      setRole('farmer');
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const payload = {
        name,
        email,
        phone,
        password,
        role,
        farm_name: farmName || `${name}'s Farm`,
        village,
        district,
        state,
        pincode,
        farm_size_acres: farmSize,
        farming_type: farmingType,
        organic_cert_number: certNumber
      };

      const res = await register(payload);
      if (res.success) {
        if (role === 'farmer') navigate('/farmer/dashboard');
        else navigate('/consumer/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-12 space-y-6">
      {/* Title */}
      <div className="text-center space-y-1">
        <div className="w-12 h-12 bg-forest-600 rounded-2xl flex items-center justify-center text-white mx-auto shadow-md">
          <Sprout className="w-7 h-7 text-emerald-300" />
        </div>
        <h1 className="text-2xl font-extrabold text-forest-900 tracking-tight">
          Join FarmDirect Platform
        </h1>
        <p className="text-xs text-slate-500">
          Smart India Hackathon SIH26033: Elimination of Agricultural Intermediaries
        </p>
      </div>

      {/* Role Toggle Tabs */}
      <div className="grid grid-cols-2 gap-3 bg-cream-200/60 p-1.5 rounded-2xl border border-cream-300">
        <button
          type="button"
          onClick={() => setRole('consumer')}
          className={`py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
            role === 'consumer'
              ? 'bg-white text-forest-900 shadow-md ring-2 ring-forest-500/20'
              : 'text-slate-600 hover:text-forest-900'
          }`}
        >
          <ShoppingBag className="w-4 h-4 text-sky-600" />
          <span>I am a Consumer / Buyer</span>
        </button>

        <button
          type="button"
          onClick={() => setRole('farmer')}
          className={`py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
            role === 'farmer'
              ? 'bg-forest-600 text-white shadow-md'
              : 'text-slate-600 hover:text-forest-900'
          }`}
        >
          <Sprout className="w-4 h-4 text-emerald-300" />
          <span>I am a Farmer / Producer</span>
        </button>
      </div>

      {/* Registration Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-300 shadow-card space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ramesh Patil"
              className="w-full p-2.5 rounded-xl border border-cream-300 text-xs focus:ring-2 focus:ring-forest-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Contact Phone</label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 9422233445"
              className="w-full p-2.5 rounded-xl border border-cream-300 text-xs focus:ring-2 focus:ring-forest-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="farmer@farmdirect.in"
              className="w-full p-2.5 rounded-xl border border-cream-300 text-xs focus:ring-2 focus:ring-forest-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full p-2.5 rounded-xl border border-cream-300 text-xs focus:ring-2 focus:ring-forest-500"
            />
          </div>
        </div>

        {/* Farmer Specific Fields */}
        {role === 'farmer' && (
          <div className="pt-4 border-t border-cream-200 space-y-4 animate-in fade-in">
            <span className="text-xs font-extrabold uppercase text-leaf-700 block">
              Farm & Cultivation Details
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Farm / Cooperative Name</label>
                <input
                  type="text"
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                  placeholder="e.g. Sahyadri Agro Farms"
                  className="w-full p-2.5 rounded-xl border border-cream-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Village / Locality</label>
                <input
                  type="text"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  placeholder="e.g. Lasalgaon"
                  className="w-full p-2.5 rounded-xl border border-cream-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">District</label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="e.g. Nashik"
                  className="w-full p-2.5 rounded-xl border border-cream-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">State</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="Maharashtra"
                  className="w-full p-2.5 rounded-xl border border-cream-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Farm Size (Acres)</label>
                <input
                  type="number"
                  value={farmSize}
                  onChange={(e) => setFarmSize(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-cream-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Farming Type</label>
                <select
                  value={farmingType}
                  onChange={(e) => setFarmingType(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-cream-300 text-xs"
                >
                  <option value="organic">Certified Organic (NPOP)</option>
                  <option value="natural">Natural / Residue-Free (ZBNF)</option>
                  <option value="conventional">Conventional IPM</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Organic Certificate No. (Optional)</label>
                <input
                  type="text"
                  value={certNumber}
                  onChange={(e) => setCertNumber(e.target.value)}
                  placeholder="e.g. MAH-NPOP-2023-8910"
                  className="w-full p-2.5 rounded-xl border border-cream-300 text-xs"
                />
              </div>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 rounded-xl bg-forest-600 hover:bg-forest-700 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2 active:scale-95 mt-4"
        >
          <span>{loading ? 'Creating Account...' : `Register as ${role === 'farmer' ? 'Farmer' : 'Consumer'}`}</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <p className="text-center text-xs text-slate-500 pt-2">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-forest-700 hover:underline">
            Sign In here
          </Link>
        </p>
      </form>
    </div>
  );
}
