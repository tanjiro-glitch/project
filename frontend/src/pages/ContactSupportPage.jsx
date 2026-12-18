import React, { useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Phone, 
  Mail, 
  MapPin, 
  MessageSquare, 
  CheckCircle2, 
  ShieldCheck, 
  Clock 
} from 'lucide-react';

export default function ContactSupportPage() {
  const { user } = useAuth();
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('quality');
  const [orderNumber, setOrderNumber] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in to submit an official support/grievance ticket.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.submitComplaint({
        subject,
        description,
        category,
        order_id: null
      });
      if (res.success) {
        setSubmitted(true);
        setSubject('');
        setDescription('');
      }
    } catch (err) {
      alert(err.message || 'Failed to submit grievance');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Title */}
      <div className="border-b border-cream-200 pb-5">
        <span className="text-leaf-600 font-extrabold text-xs uppercase tracking-wider">
          Grievance & Assistance
        </span>
        <h1 className="text-3xl font-extrabold text-forest-900 tracking-tight mt-1">
          Kisan Support & Consumer Helpdesk
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Have questions regarding farm verification, orders, transit crates, or platform payments? Our team resolves all issues within 24 hours.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Contact Channels */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-forest-900 text-white rounded-3xl p-6 sm:p-8 space-y-6 shadow-card">
            <div>
              <span className="text-emerald-400 font-extrabold text-xs uppercase tracking-wider">
                Direct Helpdesk
              </span>
              <h3 className="text-xl font-extrabold text-white mt-1">
                24/7 Kisan Assistance
              </h3>
            </div>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-white text-sm">Toll-Free National Helpline</strong>
                  <span className="text-amber-300 font-mono font-bold text-base block">1800-180-1551</span>
                  <p className="text-slate-400 text-[11px]">Free calls in Hindi, Marathi, Punjabi, Kannada, Bengali & English.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-white text-sm">Official Email Grievances</strong>
                  <span className="text-slate-300 font-medium">support@farmdirect.gov.in</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-sky-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-white text-sm">Agricultural Innovation Cell</strong>
                  <span className="text-slate-300 font-medium">Krishi Bhawan, Dr. Rajendra Prasad Road, New Delhi - 110001</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-forest-800 text-[11px] text-slate-300 flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              <span>Average grievance resolution turnaround: <strong>4.2 hours</strong></span>
            </div>
          </div>
        </div>

        {/* Right: Grievance Submission Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-cream-300 shadow-soft space-y-4">
          <h3 className="font-extrabold text-base text-forest-900 border-b border-cream-200 pb-3">
            Submit a Support / Dispute Ticket
          </h3>

          {submitted ? (
            <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-300 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h4 className="text-base font-extrabold text-forest-900">Grievance Ticket Logged</h4>
              <p className="text-xs text-slate-600">
                Your ticket has been dispatched directly to the FarmDirect Agricultural Admin team. You can track resolution in your dashboard.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-4 py-2 bg-forest-600 text-white rounded-xl text-xs font-bold mt-2"
              >
                Submit Another Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Issue Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-cream-300 bg-white"
                >
                  <option value="quality">Produce Quality or Freshness</option>
                  <option value="delivery">Delivery Delay / Transit Packaging</option>
                  <option value="payment">Escrow Payment / UPI Refund</option>
                  <option value="fraud">Farmer Verification / APMC Price Fraud</option>
                  <option value="other">General Platform Feedback</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Subject / Summary</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Inquired about delivery crate packaging"
                  className="w-full p-2.5 rounded-xl border border-cream-300"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Detailed Description</label>
                <textarea
                  rows="4"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide complete details including batch number or order number if applicable..."
                  className="w-full p-2.5 rounded-xl border border-cream-300"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-forest-600 hover:bg-forest-700 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span>{submitting ? 'Submitting...' : 'Submit Grievance Ticket'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
