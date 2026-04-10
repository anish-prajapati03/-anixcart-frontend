import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function ProductCard({ product, onAddToCart, onAuthRequired }) {
  const { user } = useAuth();
  const [added, setAdded] = useState(false);

  function handleAdd() {
    if (!user) { onAuthRequired(); return; }
    onAddToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  function handleBuy() {
    if (!user) { onAuthRequired(); return; }
  }

  return (
    <div className="bg-white rounded-2xl shadow hover:shadow-lg transition overflow-hidden flex flex-col">
      <div className="relative">
        <img
          src={product.image || 'https://via.placeholder.com/400x250'}
          alt={product.name}
          className="w-full h-36 sm:h-48 object-cover"
        />
        {product.stock <= 5 && product.stock > 0 && (
          <span className="absolute top-2 left-2 bg-orange-500 text-white text-xs px-2 py-0.5 rounded-lg font-medium">
            Only {product.stock} left
          </span>
        )}
        {product.stock === 0 && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-lg font-medium">
            Out of Stock
          </span>
        )}
      </div>

      <div className="p-3 sm:p-4 flex flex-col flex-1">
        <h3 className="font-semibold text-gray-800 text-sm sm:text-base leading-snug line-clamp-2">{product.name}</h3>
        <p className="text-gray-400 text-xs mt-1 flex-1 line-clamp-2 hidden sm:block">{product.description}</p>

        <div className="mt-2 sm:mt-3">
          <span className="text-indigo-600 font-bold text-base sm:text-xl">
            ₹{Number(product.price).toLocaleString('en-IN')}
          </span>
          <span className="text-gray-400 text-xs ml-1 hidden sm:inline">incl. all taxes</span>
        </div>

        {!user && (
          <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1 mt-2">
            🔒 Login to purchase
          </p>
        )}

        <div className="flex gap-1.5 sm:gap-2 mt-2 sm:mt-3">
          <button
            onClick={handleAdd}
            disabled={product.stock === 0}
            className={`flex-1 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium transition border
              ${product.stock === 0
                ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                : !user
                  ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed opacity-70'
                  : added
                    ? 'bg-green-500 text-white border-green-500'
                    : 'bg-amber-400 hover:bg-amber-500 text-gray-900 border-amber-400'
              }`}
          >
            {added ? '✓ Added' : '🛒 Cart'}
          </button>

          <button
            onClick={handleBuy}
            disabled={product.stock === 0}
            className={`flex-1 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium transition border
              ${product.stock === 0
                ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                : !user
                  ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed opacity-70'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-600'
              }`}
          >
            ⚡ Buy
          </button>
        </div>
      </div>
    </div>
  );
}
