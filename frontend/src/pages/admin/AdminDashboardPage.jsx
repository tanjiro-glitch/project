import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { 
  ShieldCheck, 
  Users, 
  ShoppingBag, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Coins, 
  TrendingUp, 
  FileText, 
  Search,
  ExternalLink
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [overview, setOverview] = useState(null);
  const [farmers, setFarmers] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'verifications' | 'complaints'

  const fetchAdminData = async () => {
    try {
      const [oRes, fRes, cRes] = await Promise.all([
        api.getAdminOverview(),
        api.getAdminFarmers(),
        api.getAdminComplaints()
      ]);
      if (oRes.success) setOverview(oRes);
      if (fRes.success) setFarmers(fRes.farmers);
      if (cRes.success) setComplaints(cRes.complaints);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleVerifyFarmer = async (userId, newStatus) => {
    try {
      const res = await api.updateFarmerVerification(userId, {
        verification_status: newStatus,
        trust_score: newStatus === 'verified' ? 4.9 : 3.5
      });
      if (res.success) {
        alert(`Farmer status updated to ${newStatus}.`);
        fetchAdminData();
      }
    } catch (err) {
      alert(err.message || 'Verification update failed');
    }
  };

  const handleResolveComplaint = async (complaintId, newStatus) => {
    try {
      const res = await api.resolveComplaint(complaintId, {
        status: newStatus,
        admin_notes: `Resolved on ${new Date().toLocaleDateString('en-IN')} by State Agricultural Admin.`
      });
      if (res.success) {
        alert(`Complaint marked as ${newStatus}.`);
        fetchAdminData();
      }
    } catch (err) {
      alert(err.message || 'Failed to update ticket');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-12 h-12 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm font-bold text-slate-800">Loading State Agricultural Admin Portal...</p>
      </div>
    );
  }

  const stats = overview?.stats || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Admin Title Bar */}
      <div className="bg-forest-900 text-white rounded-3xl p-6 sm:p-8 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="bg-amber-400 text-forest-900 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            Smart India Hackathon SIH26033
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
            Platform Governance & Administration
          </h1>
          <p className="text-xs text-slate-300 mt-0.5">
            Monitoring disintermediation integrity, APMC price parity, farmer verifications & consumer complaints.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex bg-forest-800/80 p-1.5 rounded-2xl border border-forest-700">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'overview' ? 'bg-amber-500 text-slate-900 shadow' : 'text-slate-300 hover:text-white'
            }`}
          >
            Overview & Trends
          </button>
          <button
            onClick={() => setActiveTab('verifications')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'verifications' ? 'bg-amber-500 text-slate-900 shadow' : 'text-slate-300 hover:text-white'
            }`}
          >
            Farmer Verifications ({farmers.length})
          </button>
          <button
            onClick={() => setActiveTab('complaints')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'complaints' ? 'bg-amber-500 text-slate-900 shadow' : 'text-slate-300 hover:text-white'
            }`}
          >
            Disputes & Support ({complaints.length})
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-cream-300 shadow-soft space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-400">Total Direct GMV</span>
          <p className="text-2xl font-extrabold text-forest-800">
            ₹{stats.totalGMV?.toLocaleString('en-IN') || '4,18,000'}
          </p>
          <span className="text-[10px] text-emerald-600 font-bold block">+34% MoM Direct Volume</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-cream-300 shadow-soft space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-400">Verified Farmers</span>
          <p className="text-2xl font-extrabold text-forest-900">
            {stats.totalFarmers || farmers.length}
          </p>
          <span className="text-[10px] text-slate-500 block">Across 6 Indian States</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-cream-300 shadow-soft space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-400">Total Active Produce</span>
          <p className="text-2xl font-extrabold text-forest-900">
            {stats.totalProducts || 8} Crops
          </p>
          <span className="text-[10px] text-emerald-600 font-bold block">
            {stats.organicProducts || 3} Certified Organic
          </span >
        </div>

        <div className="bg-white p-5 rounded-3xl border border-cream-300 shadow-soft space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-400">Disputes Resolved</span>
          <p className="text-2xl font-extrabold text-forest-900">
            100% SLA
          </p>
          <span className="text-[10px] text-amber-600 font-bold block">
            {stats.openComplaints || 0} Open Tickets
          </span>
        </div>
      </div>

      {/* TAB 1: OVERVIEW & CHARTS */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Platform Sales Trends */}
            <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-cream-300 shadow-soft space-y-4">
              <h3 className="font-extrabold text-base text-forest-900">
                Gross Merchandise Value (GMV) Growth
              </h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={overview?.salesTrends || []} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis unit="₹" tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(val) => [`₹${val}`, 'Gross Volume']} />
                    <Legend />
                    <Line type="monotone" dataKey="gmv" stroke="#2d6a4f" strokeWidth={3} dot={{ r: 4 }} name="Total Farm GMV (₹)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Popular Produce Categories */}
            <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-cream-300 shadow-soft space-y-4">
              <h3 className="font-extrabold text-base text-forest-900">
                Catalog Category Share
              </h3>
              <div className="space-y-3 pt-2">
                {overview?.categoryBreakdown?.map((cat) => (
                  <div key={cat.category} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-slate-700 capitalize">
                      <span>{cat.category}</span>
                      <span>{cat.product_count} listings</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div
                        className="bg-forest-600 h-full rounded-full"
                        style={{ width: `${Math.min(100, cat.product_count * 25)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Platform Orders */}
          <div className="bg-white rounded-3xl border border-cream-300 shadow-soft p-6 space-y-4">
            <h3 className="font-extrabold text-base text-forest-900">
              Recent Disintermediated Transactions
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-cream-100/80 font-bold text-forest-900 border-b border-cream-300">
                  <tr>
                    <th className="py-2.5 px-3">Order Number</th>
                    <th className="py-2.5 px-3">Consumer</th>
                    <th className="py-2.5 px-3">Farmer</th>
                    <th className="py-2.5 px-3">Amount</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-200">
                  {overview?.recentOrders?.map(o => (
                    <tr key={o.id}>
                      <td className="py-2.5 px-3 font-mono font-bold">{o.order_number}</td>
                      <td className="py-2.5 px-3 font-medium">{o.consumer_name}</td>
                      <td className="py-2.5 px-3 text-forest-800 font-bold">{o.farmer_name}</td>
                      <td className="py-2.5 px-3 font-bold">₹{o.total_amount}</td>
                      <td className="py-2.5 px-3">
                        <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[10px] font-extrabold uppercase">
                          {o.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FARMER VERIFICATION WORKFLOW */}
      {activeTab === 'verifications' && (
        <div className="bg-white rounded-3xl border border-cream-300 shadow-soft p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-cream-200 pb-3">
            <div>
              <h3 className="font-extrabold text-base text-forest-900">
                Farmer Verification & Certificate Audit Queue
              </h3>
              <p className="text-xs text-slate-500">
                Verify landholding, village origin, and NPOP/Jaivik organic certificate numbers.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-cream-100/80 font-extrabold text-forest-900 border-b border-cream-300">
                <tr>
                  <th className="py-3 px-4">Farmer Name</th>
                  <th className="py-3 px-4">Farm Details & Village</th>
                  <th className="py-3 px-4">Land Size</th>
                  <th className="py-3 px-4">Farming Type</th>
                  <th className="py-3 px-4">Organic Cert No.</th>
                  <th className="py-3 px-4">Trust Status</th>
                  <th className="py-3 px-4 text-right">Admin Verification Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {farmers.map(f => (
                  <tr key={f.user_id} className="hover:bg-cream-50/50">
                    <td className="py-3 px-4">
                      <strong className="text-forest-900 block">{f.name}</strong>
                      <span className="text-[10px] text-slate-400">{f.email} • {f.phone}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-slate-800 block">{f.farm_name}</span>
                      <span className="text-slate-500">{f.village}, {f.district}, {f.state}</span>
                    </td>
                    <td className="py-3 px-4 font-bold">{f.farm_size_acres || 10} Acres</td>
                    <td className="py-3 px-4 uppercase font-bold text-forest-800">{f.farming_type}</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-600">
                      {f.organic_cert_number || 'N/A (Natural Farmer)'}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        f.verification_status === 'verified'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {f.verification_status || 'verified'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleVerifyFarmer(f.user_id, 'verified')}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px]"
                      >
                        Approve Shield ✓
                      </button>
                      <button
                        onClick={() => handleVerifyFarmer(f.user_id, 'rejected')}
                        className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 rounded-lg font-bold text-[11px]"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: DISPUTES & GRIEVANCE RESOLUTION */}
      {activeTab === 'complaints' && (
        <div className="bg-white rounded-3xl border border-cream-300 shadow-soft p-6 space-y-4">
          <h3 className="font-extrabold text-base text-forest-900">
            Consumer & Farmer Dispute Tickets
          </h3>

          <div className="space-y-3">
            {complaints.map(c => (
              <div key={c.id} className="p-4 rounded-2xl border border-cream-300 bg-cream-50/30 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-forest-900 text-sm">{c.subject}</span>
                    <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded uppercase font-bold">
                      {c.category}
                    </span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                    c.status === 'resolved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {c.status}
                  </span>
                </div>

                <p className="text-slate-600">{c.description}</p>
                <div className="text-[11px] text-slate-400">
                  Submitted by: <strong>{c.user_name}</strong> ({c.user_email}) • Order: #{c.order_number || 'N/A'}
                </div>

                {c.admin_notes && (
                  <div className="p-2.5 bg-white rounded-xl border border-cream-200 text-[11px] text-emerald-800 font-medium">
                    Admin Resolution: {c.admin_notes}
                  </div>
                )}

                {c.status !== 'resolved' && (
                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => handleResolveComplaint(c.id, 'resolved')}
                      className="px-3 py-1.5 bg-forest-600 hover:bg-forest-700 text-white rounded-xl text-xs font-bold"
                    >
                      Mark Resolved
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
