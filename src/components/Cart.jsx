import { useState } from 'react';
import CheckoutModal from './CheckoutModal';

export default function Cart({ cart, onRemove, onClear, onClose }) {
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const total = cart.reduce((sum, item) => sum + parseFloat(item.product.price) * item.qty, 0);

  function handleOrderPlaced() { onClear(); }

  return (
    <>
      <div className="fixed inset-0 z-50 flex justify-end">
        <div className="absolute inset-0 bg-black/40" onClick={onClose} />

        {/* Full screen on mobile, w-80 on sm+ */}
        <div className="relative bg-white w-full sm:w-96 h-full shadow-2xl flex flex-col">
          <div className="flex items-center justify-between p-4 border-b">
            <h2 className="font-bold text-lg">🛒 Cart ({cart.length})</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-2xl p-1">✕</button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {cart.length === 0 && (
              <div className="flex flex-col items-center justify-center h-48 text-gray-400">
                <span className="text-5xl mb-3">🛒</span>
                <p className="font-medium">Your cart is empty</p>
                <button onClick={onClose} className="mt-3 text-indigo-600 text-sm hover:underline">Continue Shopping</button>
              </div>
            )}
            {cart.map(item => (
              <div key={item.id} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                <img src={item.product.image} alt={item.product.name} className="w-14 h-14 object-cover rounded-lg flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{item.product.name}</p>
                  <p className="text-indigo-600 text-sm">₹{Number(item.product.price).toLocaleString('en-IN')} × {item.qty}</p>
                  <p className="text-gray-500 text-xs">= ₹{(item.product.price * item.qty).toLocaleString('en-IN')}</p>
                </div>
                <button onClick={() => onRemove(item.id)} className="text-red-400 hover:text-red-600 text-xl p-1 flex-shrink-0">✕</button>
              </div>
            ))}
          </div>

          {cart.length > 0 && (
            <div className="p-4 border-t space-y-3">
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-indigo-600">₹{total.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
              </div>
              <button onClick={onClear} className="w-full border border-gray-200 hover:bg-gray-50 text-gray-600 py-2.5 rounded-xl text-sm transition">
                Clear Cart
              </button>
              <button
                onClick={() => setCheckoutOpen(true)}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-medium transition"
              >
                Proceed to Checkout
              </button>
            </div>
          )}
        </div>
      </div>

      {checkoutOpen && (
        <CheckoutModal
          total={total}
          cart={cart}
          onClose={() => { setCheckoutOpen(false); onClose(); }}
          onOrderPlaced={handleOrderPlaced}
        />
      )}
    </>
  );
}
