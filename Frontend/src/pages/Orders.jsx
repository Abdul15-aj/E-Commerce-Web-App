import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await API.get('/orders/my-orders');
        setOrders(res.data);
      } catch (err) {
        console.error('Failed to parse purchase tracking payload array.', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getStatusStyle = (status) => {
    switch (status) {
      case 'delivered': return 'bg-green-50 text-green-700 border-green-200';
      case 'pending': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'processing': return 'bg-blue-50 text-blue-700 border-blue-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <button onClick={() => navigate('/catalog')} className="text-sm font-semibold text-blue-600 hover:underline mb-2 block">
              ← Return to Catalog
            </button>
            <h1 className="text-2xl font-black text-slate-800">Your Purchase Manifests</h1>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400 font-medium">Extracting transaction log rows...</div>
        ) : orders.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-xl border border-slate-100 text-slate-500 shadow-xs">
            <p className="text-lg font-bold mb-1">No orders tracked yet</p>
            <p className="text-sm text-slate-400">Head over to the storefront catalog grid to assemble a dynamic basket sequence!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => (
              <div key={order.id} className="bg-white p-6 rounded-xl shadow-xs border border-slate-100 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <div className="text-xs font-mono text-slate-400 mb-1">ID: {order.id}</div>
                  <div className="text-xs text-slate-500">Placed: {new Date(order.created_at).toLocaleDateString()}</div>
                </div>
                <div className="flex items-center gap-6 justify-between sm:justify-end">
                  <div className="text-right">
                    <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Amount</div>
                    <div className="text-lg font-extrabold text-slate-900">${parseFloat(order.total_amount).toFixed(2)}</div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border capitalize ${getStatusStyle(order.status)}`}>
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}