import { useState, useEffect, useRef } from 'react';
import { useAuth } from './context/AuthContext';
import api from './api';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import Cart from './components/Cart';
import AuthModal from './components/AuthModal';
import Chatbot from './components/Chatbot';

const CATEGORIES = [
  { value: 'all', label: '🛍️ All Products' },
  { value: 'electronics', label: '💻 Electronics' },
  { value: 'audio', label: '🎧 Audio' },
  { value: 'accessories', label: '🔌 Accessories' },
  { value: 'wearables', label: '⌚ Wearables' },
  { value: 'peripherals', label: '🖱️ Peripherals' },
  { value: 'other', label: '📦 Other' },
];

export default function App() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [category, setCategory] = useState('all');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const params = category !== 'all' ? `?category=${category}` : '';
    api.get(`/products/${params}`)
      .then(res => setProducts(res.data))
      .catch(() => setError('Failed to load products. Make sure Django is running.'))
      .finally(() => setLoading(false));
  }, [category]);

  useEffect(() => {
    if (user) {
      api.get('/cart/').then(res => setCart(res.data)).catch(() => {});
    } else {
      setCart([]);
    }
  }, [user]);

  async function addToCart(product) {
    try {
      const res = await api.post('/cart/add/', { product_id: product.id });
      setCart(prev => {
        const exists = prev.find(i => i.id === res.data.id);
        if (exists) return prev.map(i => i.id === res.data.id ? res.data : i);
        return [...prev, res.data];
      });
    } catch {}
  }

  async function removeFromCart(itemId) {
    await api.delete(`/cart/remove/${itemId}/`);
    setCart(prev => prev.filter(i => i.id !== itemId));
  }

  async function clearCart() {
    await api.delete('/cart/clear/');
    setCart([]);
  }

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const activeCategory = CATEGORIES.find(c => c.value === category);

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar
        cartCount={cartCount}
        onCartOpen={() => setCartOpen(true)}
        onAuthOpen={() => setAuthOpen(true)}
      />

      <main className="max-w-6xl mx-auto px-3 sm:px-4 py-6 sm:py-8">

        {/* Header + Dropdown Row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">Our Products</h2>
            <p className="text-gray-500 mt-1">
              {user ? `Welcome back, ${user}! Happy shopping 🎉` : 'Login to add products to your cart'}
            </p>
          </div>

          {/* Category Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(o => !o)}
              className="flex items-center gap-2 bg-white border border-gray-200 hover:border-indigo-400 text-gray-700 px-3 sm:px-4 py-2.5 rounded-xl shadow-sm text-sm font-medium transition w-full sm:min-w-48 justify-between"
            >
              <span>{activeCategory?.label}</span>
              <svg
                className={`w-4 h-4 text-gray-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
                fill="none" viewBox="0 0 24 24" stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-white border border-gray-100 rounded-2xl shadow-xl z-30 overflow-hidden">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat.value}
                    onClick={() => { setCategory(cat.value); setDropdownOpen(false); }}
                    className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 transition
                      ${category === cat.value
                        ? 'bg-indigo-50 text-indigo-700 font-semibold'
                        : 'text-gray-700 hover:bg-gray-50'
                      }`}
                  >
                    {category === cat.value && (
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 flex-shrink-0" />
                    )}
                    {category !== cat.value && <span className="w-1.5 h-1.5 flex-shrink-0" />}
                    {cat.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Active filter badge */}
        {category !== 'all' && (
          <div className="flex items-center gap-2 mb-5">
            <span className="text-sm text-gray-500">Showing:</span>
            <span className="inline-flex items-center gap-1.5 bg-indigo-100 text-indigo-700 text-sm font-medium px-3 py-1 rounded-full">
              {activeCategory?.label}
              <button onClick={() => setCategory('all')} className="hover:text-indigo-900 ml-1 text-base leading-none">×</button>
            </span>
          </div>
        )}

        {loading && (
          <div className="flex justify-center items-center h-48">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4">{error}</div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <p className="text-5xl mb-3">🔍</p>
            <p className="text-lg font-medium">No products found in this category</p>
            <button onClick={() => setCategory('all')} className="mt-3 text-indigo-600 hover:underline text-sm">
              View all products
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
          {products.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={addToCart}
              onAuthRequired={() => setAuthOpen(true)}
            />
          ))}
        </div>
      </main>

      {cartOpen && (
        <Cart
          cart={cart}
          onRemove={removeFromCart}
          onClear={clearCart}
          onClose={() => setCartOpen(false)}
        />
      )}

      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
      <Chatbot />
    </div>
  );
}
