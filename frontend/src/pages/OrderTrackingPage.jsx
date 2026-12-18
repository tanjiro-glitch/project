import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { 
  CheckCircle2, 
  Clock, 
  Truck, 
  Package, 
  MapPin, 
  Phone, 
  Calendar, 
  ArrowLeft,
  ShieldCheck,
  User,
  ShoppingBag,
  ExternalLink
} from 'lucide-react';

export default function OrderTrackingPage() {
  const { identifier } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchOrder() {
      setLoading(true);
      try {
        const res = await api.getOrderTracking(identifier);
        if (res.success) {
          setOrder(res.order);
        } else {
          setError(res.message);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchOrder();
  }, [identifier]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-12 h-12 border-4 border-forest-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm font-bold text-forest-900">Tracking direct farm dispatch...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-forest-900">Order Not Found</h2>
        <p className="text-xs text-slate-500">{error || 'Could not locate this order reference.'}</p>
        <Link to="/marketplace" className="inline-block px-5 py-2.5 bg-forest-600 text-white font-bold rounded-xl text-xs">
          Return to Marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Navigation & Status Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-cream-200 pb-5">
        <div>
          <Link to="/consumer/dashboard" className="text-xs font-bold text-forest-700 flex items-center gap-1 hover:underline mb-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to My Orders</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900">
            Order Lifecycle: #{order.order_number}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Placed on {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="bg-emerald-100 text-forest-800 text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider border border-emerald-300">
            Status: {order.status}
          </span>
        </div>
      </div>

      {/* Visual Timeline Stepper */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-300 shadow-card space-y-6">
        <h3 className="font-extrabold text-base text-forest-900">
          Live Farm-to-Doorstep Tracking
        </h3>

        {/* Horizontal Timeline (Desktop) & Vertical (Mobile) */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 relative">
          {order.timeline?.map((step, index) => (
            <div key={step.key} className="relative flex flex-col items-center text-center space-y-2">
              {/* Connecting line on desktop */}
              {index < order.timeline.length - 1 && (
                <div
                  className={`hidden sm:block absolute top-5 left-1/2 w-full h-1 -z-0 ${
                    step.isCompleted ? 'bg-leaf-500' : 'bg-slate-200'
                  }`}
                />
              )}

              {/* Step Icon */}
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs relative z-10 transition-colors ${
                  step.isCompleted
                    ? 'bg-leaf-600 text-white shadow-md'
                    : step.isCurrent
                    ? 'bg-amber-500 text-white ring-4 ring-amber-200 shadow'
                    : 'bg-slate-100 text-slate-400 border border-slate-300'
                }`}
              >
                {step.isCompleted ? <CheckCircle2 className="w-5 h-5" /> : index + 1}
              </div>

              {/* Step Label */}
              <div>
                <span className={`text-xs block font-extrabold ${step.isCompleted || step.isCurrent ? 'text-forest-900' : 'text-slate-400'}`}>
                  {step.label}
                </span>
                <span className="text-[10px] text-slate-500 block leading-tight mt-0.5">
                  {step.desc}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Tracking Note */}
        {order.tracking_notes && (
          <div className="bg-cream-100/80 p-4 rounded-2xl border border-cream-300 text-xs text-forest-900 space-y-1">
            <strong className="block font-bold">Farmer / Logistics Dispatch Note:</strong>
            <p className="text-slate-700 italic">"{order.tracking_notes}"</p>
          </div>
        )}
      </div>

      {/* Details Grid: Farmer, Delivery, Payment */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {/* Farmer Info */}
        <div className="bg-white p-5 rounded-3xl border border-cream-300 shadow-soft space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            <User className="w-4 h-4 text-forest-600" />
            <span>Farmer Origin</span>
          </div>
          <div>
            <h4 className="font-extrabold text-forest-900 text-sm">{order.farmer_name}</h4>
            <p className="text-xs text-slate-500">{order.farm_name}</p>
            <p className="text-xs text-slate-500">{order.village}, {order.state}</p>
          </div>
          <div className="pt-2 border-t border-cream-200 flex items-center gap-1.5 text-xs text-leaf-700 font-bold">
            <Phone className="w-3.5 h-3.5" />
            <span>{order.farmer_phone}</span>
          </div>
        </div>

        {/* Delivery Details */}
        <div className="bg-white p-5 rounded-3xl border border-cream-300 shadow-soft space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            <MapPin className="w-4 h-4 text-forest-600" />
            <span>Delivery Destination</span>
          </div>
          <div>
            <h4 className="font-extrabold text-forest-900 text-sm">{order.shipping_name}</h4>
            <p className="text-xs text-slate-600 line-clamp-2">{order.shipping_address}</p>
            <p className="text-xs text-slate-500">PIN: {order.shipping_pincode}</p>
          </div>
          <div className="pt-2 border-t border-cream-200 text-xs text-slate-500 font-medium">
            Type: <strong className="capitalize text-forest-900">{order.delivery_type}</strong>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="bg-white p-5 rounded-3xl border border-cream-300 shadow-soft space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Payment Summary</span>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-forest-800">₹{order.total_amount}</span>
            <span className="block text-[11px] text-emerald-700 font-bold">
              Status: {order.payment_status?.toUpperCase()}
            </span>
          </div>
          <div className="pt-2 border-t border-cream-200 text-[11px] text-slate-400 font-mono truncate">
            Ref: {order.transaction_ref || 'FD-ESCROW-2026'}
          </div>
        </div>
      </div>

      {/* Items in Order */}
      <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-soft space-y-4">
        <h3 className="font-extrabold text-base text-forest-900">
          Harvest Items ({order.items?.length || 0})
        </h3>

        <div className="divide-y divide-cream-200">
          {order.items?.map((item) => (
            <div key={item.id} className="py-3 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="w-12 h-12 rounded-xl object-cover border border-cream-200"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=100';
                  }}
                />
                <div>
                  <h4 className="font-bold text-forest-900">{item.title}</h4>
                  <span className="text-slate-400">{item.quantity} {item.unit} @ ₹{item.unit_price}/{item.unit}</span>
                </div>
              </div>

              <span className="font-extrabold text-forest-900 text-sm">
                ₹{item.total_price}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
