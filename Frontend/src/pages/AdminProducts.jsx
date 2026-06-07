import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  // Unified Form Data Payload Object
  const [formData, setFormData] = useState({ 
    name: '', 
    description: '', 
    price: '', 
    stock_quantity: '', 
    image_url: '' 
  });
  const [editingId, setEditingId] = useState(null);

  // Security Verification and Data Load on Mount
  useEffect(() => {
    const userSession = JSON.parse(localStorage.getItem('user'));
    if (!userSession || userSession.role !== 'admin') {
      alert('Access Denied: Administrative Clearance Required.');
      navigate('/login');
      return;
    }

    // Defining fetchInventory inside the effect scope completely eliminates hoisting issues
    const fetchInventory = async () => {
      try {
        const res = await API.get('/products');
        setProducts(res.data);
      } catch (err) {
        console.error(err); // <-- Add this line to utilize the 'err' variable!
        setError('Failed to extract catalog array rows from backend.');
      } finally {
        setLoading(false);
      }
    };

    fetchInventory();
  }, [navigate]);

  // Handle Form Submissions (Both CREATE and UPDATE operations)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (editingId) {
        // UPDATE (PUT) Existing Record (Uses Backticks correctly)
        const res = await API.put(`/products/${editingId}`, formData);
        setProducts(products.map(p => p.id === editingId ? res.data : p));
        setSuccess('Product row successfully updated!');
      } else {
        // CREATE (POST) New Record
        const res = await API.post('/products', formData);
        setProducts([res.data, ...products]);
        setSuccess('New product cleanly appended to catalog!');
      }
      
      // Reset Form State
      setFormData({ name: '', description: '', price: '', stock_quantity: '', image_url: '' });
      setEditingId(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Inventory database alteration rejected.');
    }
  };

  const handleEditClick = (product) => {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price,
      stock_quantity: product.stock_quantity,
      image_url: product.image_url || ''
    });
  };

const handleDeleteClick = async (id) => {
    if (!window.confirm('Permanently remove this product from the database catalog?')) return;
    try {
      await API.delete(`/products/${id}`);
      setProducts(products.filter(p => p.id !== id));
      setSuccess('Product successfully dropped from relational tables.');
    } catch (err) {
      console.error(err); // <-- Add this line to utilize the 'err' variable!
      setError('Wipe operation failed.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Admin Sidebar Operations Nav */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-200 p-6 flex flex-col justify-between">
        <div>
          <h2 className="text-xl font-black tracking-tight text-white mb-8 flex items-center gap-2">
            🛡️ Admin Control Deck
          </h2>
          <nav className="space-y-2">
            <button className="w-full text-left bg-slate-800 text-white font-medium py-2 px-3 rounded-md">
              📦 Manage Products
            </button>
            <button onClick={() => navigate('/catalog')} className="w-full text-left text-slate-400 hover:text-white py-2 px-3 rounded-md transition">
              👁️ View Storefront
            </button>
          </nav>
        </div>
        <button 
          onClick={() => { localStorage.clear(); navigate('/login'); }} 
          className="mt-8 text-sm font-semibold text-slate-400 hover:text-red-400 transition text-left"
        >
          🚪 Exit Secure Session
        </button>
      </aside>

      {/* Main Panel Content Area */}
      <main className="flex-1 p-8 overflow-y-auto max-w-7xl">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Inventory Management Matrix</h1>
        <p className="text-sm text-slate-500 mb-8">Direct interface to write records, alter stock values, or drop entities from database memory.</p>

        {success && <div className="mb-6 p-3 bg-green-50 border border-green-100 text-green-600 rounded-lg text-sm font-semibold">{success}</div>}
        {error && <div className="mb-6 p-3 bg-red-50 border border-red-100 text-red-600 rounded-lg text-sm font-semibold">{error}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Column 1: Action Console Form */}
          <div className="bg-white p-6 rounded-xl shadow-xs border border-slate-100 h-fit">
            <h3 className="text-md font-bold text-slate-800 mb-4">
              {editingId ? '📝 Edit Row Attributes' : '➕ Write New Product Card'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Product Title</label>
                <input type="text" required value={formData.name} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Description</label>
                <textarea rows="3" value={formData.description} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Retail Price ($)</label>
                  <input type="number" step="0.01" required value={formData.price} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" onChange={e => setFormData({...formData, price: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Stock Vol.</label>
                  <input type="number" required value={formData.stock_quantity} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" onChange={e => setFormData({...formData, stock_quantity: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Image Asset Link Address URL</label>
                <input type="url" placeholder="https://images.unsplash.com/..." value={formData.image_url} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" onChange={e => setFormData({...formData, image_url: e.target.value})} />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-md transition duration-150 text-sm">
                  {editingId ? 'Commit Update' : 'Publish Product'}
                </button>
                {editingId && (
                  <button type="button" className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 rounded-md text-sm transition" onClick={() => { setEditingId(null); setFormData({ name: '', description: '', price: '', stock_quantity: '', image_url: '' }); }}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Column 2: Synchronized Tabular Data Rows */}
          <div className="lg:grid lg:col-span-2 bg-white rounded-xl shadow-xs border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <th className="p-4">Item Details</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Stock Count</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-sm divide-y divide-slate-100 text-slate-700">
                  {loading && <tr><td colSpan="4" className="p-8 text-center text-slate-400">Pulling table records...</td></tr>}
                  {!loading && products.length === 0 && <tr><td colSpan="4" className="p-8 text-center text-slate-400 italic">No products added yet. Complete the form to seed items.</td></tr>}
                  {products.map(product => (
                    <tr key={product.id} className="hover:bg-slate-50/70 transition">
                      <td className="p-4 max-w-xs">
                        <div className="font-bold text-slate-800 line-clamp-1">{product.name}</div>
                        <div className="text-xs text-slate-400 line-clamp-1 mt-0.5">{product.id}</div>
                      </td>
                      <td className="p-4 font-mono font-semibold">${parseFloat(product.price).toFixed(2)}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-xs font-bold ${product.stock_quantity > 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                          {product.stock_quantity} units
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-3 whitespace-nowrap">
                        <button onClick={() => handleEditClick(product)} className="text-blue-600 hover:text-blue-800 text-xs font-semibold tracking-wide">Edit</button>
                        <button onClick={() => handleDeleteClick(product.id)} className="text-red-600 hover:text-red-800 text-xs font-semibold tracking-wide">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}