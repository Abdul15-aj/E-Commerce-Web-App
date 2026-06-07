import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Catalog from './pages/Catalog';
import AdminProducts from './pages/AdminProducts'; // <-- Import your Admin interface dashboard!
import Orders from './pages/Orders';

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Authentication Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Customer Browsing Marketplace */}
        <Route path="/catalog" element={<Catalog />} />
        <Route path="/orders" element={<Orders />} />
        
        {/* Secure Administrative Controller Module */}
        <Route path="/admin/products" element={<AdminProducts />} /> {/* <-- Connect route here! */}
        
        {/* Global Fallback Redirect Link */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}