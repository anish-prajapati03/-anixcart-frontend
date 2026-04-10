import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ cartCount, onCartOpen, onAuthOpen }) {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">

        {/* Logo */}
        <div className="flex items-center gap-2">
          <span className="text-2xl">🛒</span>
          <h1 className="text-xl sm:text-2xl font-bold text-indigo-600">AnixCart</h1>
        </div>

        {/* Desktop Nav */}
        <div className="hidden sm:flex items-center gap-3">
          {user ? (
            <>
              <span className="text-sm text-gray-600">
                👋 <span className="font-medium">{user}</span>
              </span>
              <button
                onClick={onCartOpen}
                className="relative bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition"
              >
                🛒 Cart
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
              <button
                onClick={logout}
                className="border border-gray-200 hover:bg-gray-50 text-gray-600 px-4 py-2 rounded-xl text-sm font-medium transition"
              >
                Logout
              </button>
            </>
          ) : (
            <button
              onClick={onAuthOpen}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl text-sm font-medium transition"
            >
              Login / Sign Up
            </button>
          )}
        </div>

        {/* Mobile Right */}
        <div className="flex sm:hidden items-center gap-2">
          {user && (
            <button onClick={onCartOpen} className="relative p-2 text-indigo-600">
              <span className="text-xl">🛒</span>
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          )}
          <button
            onClick={() => setMenuOpen(o => !o)}
            className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition"
          >
            {menuOpen ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="sm:hidden border-t border-gray-100 px-4 py-3 space-y-2 bg-white">
          {user ? (
            <>
              <p className="text-sm text-gray-600 py-1">👋 Logged in as <span className="font-semibold">{user}</span></p>
              <button
                onClick={() => { onCartOpen(); setMenuOpen(false); }}
                className="w-full text-left bg-indigo-50 text-indigo-700 px-4 py-2.5 rounded-xl text-sm font-medium flex items-center justify-between"
              >
                <span>🛒 My Cart</span>
                {cartCount > 0 && <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{cartCount}</span>}
              </button>
              <button
                onClick={() => { logout(); setMenuOpen(false); }}
                className="w-full text-left border border-gray-200 text-gray-600 px-4 py-2.5 rounded-xl text-sm font-medium"
              >
                Logout
              </button>
            </>
          ) : (
            <button
              onClick={() => { onAuthOpen(); setMenuOpen(false); }}
              className="w-full bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium"
            >
              Login / Sign Up
            </button>
          )}
        </div>
      )}
    </nav>
  );
}
