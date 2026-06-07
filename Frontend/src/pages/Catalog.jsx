import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';
import ProductCard from '../components/ProductCard';

export default function Catalog() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const navigate = useNavigate();

  // Load the active product list out of PostgreSQL on mount
  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const res = await API.get('/products');
        setProducts(res.data);
      } catch (err) {
        setError('Could not retrieve product listings. Ensure backend is active.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCatalog();
  }, []);

  const handleAddToCart = (product) => {
    // Simple interface counter increment for tracking context state in this phase
    setCartCount(prev => prev + 1);
    alert(`Added "${product.name}" to your shopping basket!`);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Store Header Navigation */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-50 px-6 py-4 flex items-center justify-between shadow-xs">
        <h1 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
          🛍️ SwiftEcom Storefront
        </h1>
        
        <div className="flex items-center gap-6">
          <div className="relative font-bold text-slate-700 flex items-center gap-1 bg-slate-100 px-3 py-1.5 rounded-lg">
            <span>🛒 Basket:</span>
            <span className="text-blue-600 bg-white px-2 py-0.5 rounded-md shadow-xs text-sm font-extrabold">
              {cartCount}
            </span>
          </div>
          <button 
            onClick={handleLogout}
            className="text-sm font-medium text-slate-500 hover:text-red-600 transition"
          >
            Log Out
          </button>
        </div>
      </header>

      {/* Main Container Grid */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-800">Explore Our Catalog</h2>
          <p className="text-slate-500 text-sm">Discover high-quality options synced directly from our secure cloud storage arrays.</p>
        </div>

        {loading && (
          <div className="text-center py-12 text-slate-500 font-medium">Querying catalog inventory tables...</div>
        )}

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl text-center font-medium border border-red-100 max-w-xl mx-auto">{error}</div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-slate-200 text-slate-500 max-w-lg mx-auto">
            <p className="text-lg font-bold text-slate-700 mb-1">Catalog is currently empty</p>
            <p className="text-sm text-slate-400">Log into an Admin profile to populate data rows via secure dashboard CRUD inputs!</p>
          </div>
        )}

        {/* Dynamic Responsive Storefront Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map(product => (
            <ProductCard 
              key={product.id} 
              product={product} 
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>
      </main>
    </div>
  );
}