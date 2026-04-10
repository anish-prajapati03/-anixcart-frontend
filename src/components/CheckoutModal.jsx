import { useState } from 'react';
import api from '../api';

const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI', icon: '📲', desc: 'Pay via any UPI app' },
  { id: 'cod', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when your order arrives' },
];

const UPI_APPS = [
  { name: 'Google Pay', emoji: '🟢' },
  { name: 'PhonePe', emoji: '🟣' },
  { name: 'Paytm', emoji: '🔵' },
  { name: 'BHIM UPI', emoji: '🇮🇳' },
];

export default function CheckoutModal({ total, cart, onClose, onOrderPlaced }) {
  const [selected, setSelected] = useState('upi');
  const [upiApp, setUpiApp] = useState('Google Pay');
  const [upiId, setUpiId] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState(null);

  async function handlePlaceOrder() {
    setError('');
    if (!address.trim()) { setError('Please enter a delivery address.'); return; }
    if (selected === 'upi' && !upiId.trim()) { setError('Please enter your UPI ID.'); return; }
    setLoading(true);
    try {
      const res = await api.post('/orders/place/', {
        address, payment_method: selected,
        upi_app: selected === 'upi' ? upiApp : '',
        upi_id: selected === 'upi' ? upiId : '',
      });
      setOrder(res.data);
      onOrderPlaced();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to place order. Try again.');
    } finally {
      setLoading(false);
    }
  }

  // ── Success Screen ──
  if (order) {
    return (
      <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center">
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative bg-white w-full sm:max-w-md sm:mx-4 sm:rounded-2xl rounded-t-3xl shadow-2xl p-6 sm:p-8 text-center">
          <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5 sm:hidden" />
          <div className="flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-green-100 rounded-full mx-auto mb-4">
            <svg className="w-8 h-8 sm:w-10 sm:h-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-1">Order Placed! 🎉</h2>
          <p className="text-gray-500 text-sm mb-5">Thank you for shopping with AnixCart</p>

          <div className="bg-gray-50 rounded-xl p-4 text-left space-y-2 mb-4">
            {[
              ['Order ID', `#${order.id}`],
              ['Amount Paid', `₹${Number(order.total).toLocaleString('en-IN')}`],
              ['Payment', order.payment_method === 'upi' ? `UPI · ${order.upi_app}` : 'Cash on Delivery'],
            ].map(([label, val]) => (
              <div key={label} className="flex justify-between text-sm">
                <span className="text-gray-500">{label}</span>
                <span className="font-semibold text-gray-800">{val}</span>
              </div>
            ))}
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Status</span>
              <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-xs font-semibold px-2 py-0.5 rounded-full capitalize">
                ✓ {order.status}
              </span>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-left mb-5">
            <p className="text-xs text-amber-700"><span className="font-semibold">📍 Delivering to:</span> {order.address}</p>
          </div>

          <button onClick={onClose} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold transition">
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  // ── Checkout Form ──
  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white w-full sm:max-w-md sm:mx-4 sm:rounded-2xl rounded-t-3xl shadow-2xl flex flex-col max-h-[92vh] sm:max-h-[90vh]">

        <div className="sm:hidden w-10 h-1 bg-gray-200 rounded-full mx-auto mt-3" />

        <div className="flex items-center justify-between px-5 py-4 border-b">
          <div>
            <h2 className="font-bold text-lg text-gray-800">Checkout</h2>
            <p className="text-sm text-gray-400">Complete your order</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-xl p-1">✕</button>
        </div>

        <div className="overflow-y-auto p-5 space-y-5">
          <div className="bg-indigo-50 rounded-xl p-4 flex items-center justify-between">
            <span className="text-sm text-gray-600 font-medium">Order Total</span>
            <span className="text-indigo-600 font-bold text-xl">₹{total.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">📍 Delivery Address</label>
            <textarea
              rows={3} value={address} onChange={e => setAddress(e.target.value)}
              placeholder="House no., Street, City, State, PIN code..."
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">💳 Payment Method</label>
            <div className="space-y-2">
              {PAYMENT_METHODS.map(m => (
                <button key={m.id} onClick={() => setSelected(m.id)}
                  className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition text-left
                    ${selected === m.id ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'}`}
                >
                  <span className="text-2xl">{m.icon}</span>
                  <div className="flex-1">
                    <p className={`font-semibold text-sm ${selected === m.id ? 'text-indigo-700' : 'text-gray-800'}`}>{m.label}</p>
                    <p className="text-xs text-gray-400">{m.desc}</p>
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selected === m.id ? 'border-indigo-500' : 'border-gray-300'}`}>
                    {selected === m.id && <div className="w-2 h-2 rounded-full bg-indigo-500" />}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {selected === 'upi' && (
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-gray-700">Select UPI App</label>
              <div className="grid grid-cols-2 gap-2">
                {UPI_APPS.map(app => (
                  <button key={app.name} onClick={() => setUpiApp(app.name)}
                    className={`py-2.5 px-3 rounded-xl border text-sm font-medium transition
                      ${upiApp === app.name ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
                  >
                    {app.emoji} {app.name}
                  </button>
                ))}
              </div>
              <input type="text" value={upiId} onChange={e => setUpiId(e.target.value)}
                placeholder="Enter UPI ID (e.g. name@upi)"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
          )}

          {selected === 'cod' && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3">
              <span className="text-xl">ℹ️</span>
              <div>
                <p className="text-sm font-semibold text-amber-800">Cash on Delivery</p>
                <p className="text-xs text-amber-700 mt-0.5">
                  Keep exact change ready. Our delivery partner will collect
                  <span className="font-bold"> ₹{total.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span> at your doorstep.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">⚠️ {error}</div>
          )}

          <button onClick={handlePlaceOrder} disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white py-3.5 rounded-xl font-semibold text-sm transition flex items-center justify-center gap-2"
          >
            {loading ? (
              <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Placing Order...</>
            ) : '🛒 Place Order'}
          </button>
          <p className="text-center text-xs text-gray-400 pb-2">🛡️ Safe & Secure Checkout · AnixCart</p>
        </div>
      </div>
    </div>
  );
}
