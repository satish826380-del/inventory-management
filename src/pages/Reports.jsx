import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { BarChart3, TrendingDown, DollarSign, Package } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function Reports() {
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeReport, setActiveReport] = useState('stock');
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    const [pRes, tRes, oRes] = await Promise.all([
      supabase.from('products').select('*').eq('status', 'active'),
      supabase.from('stock_transactions').select('*, products(name, category)').order('created_at', { ascending: false }),
      supabase.from('purchase_orders').select('*, suppliers(name)').order('created_at', { ascending: false })
    ]);
    setProducts((pRes.data || []).map(p => ({ ...p, current_stock: Number(p.current_stock), min_stock_level: Number(p.min_stock_level), max_stock_level: Number(p.max_stock_level), unit_price: Number(p.unit_price) })));
    setTransactions(tRes.data || []);
    setOrders(oRes.data || []);
    setLoading(false);
  };

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  // Stock Summary
  const catValues = {};
  products.forEach(p => { catValues[p.category] = (catValues[p.category] || 0) + p.current_stock * p.unit_price; });
  const catData = Object.entries(catValues).map(([name, value]) => ({ name, value: Math.round(value) }));
  const totalValue = products.reduce((s, p) => s + p.current_stock * p.unit_price, 0);

  // Low Stock
  const lowStockProducts = products.filter(p => p.current_stock <= p.min_stock_level);

  // PO Report
  const poStatusCount = {};
  orders.forEach(o => { poStatusCount[o.status] = (poStatusCount[o.status] || 0) + 1; });
  const poData = Object.entries(poStatusCount).map(([name, value]) => ({ name: name.toUpperCase(), value }));

  const reports = [
    { id: 'stock', label: 'Stock Summary', icon: Package },
    { id: 'lowstock', label: 'Low Stock', icon: TrendingDown },
    { id: 'valuation', label: 'Stock Valuation', icon: DollarSign },
    { id: 'po', label: 'Purchase Orders', icon: BarChart3 },
  ];

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {reports.map(r => (
          <button key={r.id} className={`btn ${activeReport === r.id ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveReport(r.id)}>
            <r.icon size={16} />{r.label}
          </button>
        ))}
      </div>

      {activeReport === 'stock' && (
        <div>
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
            <div className="stat-card blue"><div className="stat-icon blue"><Package size={24} /></div><div className="stat-info"><h4>Total Products</h4><div className="stat-value">{products.length}</div></div></div>
            <div className="stat-card green"><div className="stat-icon green"><DollarSign size={24} /></div><div className="stat-info"><h4>Total Value</h4><div className="stat-value">₹{totalValue.toLocaleString('en-IN')}</div></div></div>
            <div className="stat-card red"><div className="stat-icon red"><TrendingDown size={24} /></div><div className="stat-info"><h4>Low/Out of Stock</h4><div className="stat-value">{lowStockProducts.length}</div></div></div>
          </div>
          <div className="card">
            <div className="card-header"><h3>Stock by Category (Value)</h3></div>
            <div className="card-body" style={{ height: 350 }}>
              {catData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={catData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" angle={-20} textAnchor="end" height={60} fontSize={12} /><YAxis fontSize={12} /><Tooltip formatter={v => `₹${v.toLocaleString('en-IN')}`} /><Bar dataKey="value" fill="#3B82F6" radius={[6,6,0,0]} /></BarChart>
                </ResponsiveContainer>
              ) : <div className="empty-state"><p>No data available</p></div>}
            </div>
          </div>
        </div>
      )}

      {activeReport === 'lowstock' && (
        <div className="card">
          <div className="card-header"><h3>Low Stock / Out of Stock Products</h3></div>
          <div className="card-body" style={{ padding: 0 }}>
            {lowStockProducts.length === 0 ? <div className="empty-state" style={{ padding: 32 }}><p>All products are well-stocked ✅</p></div> : (
              <table className="data-table">
                <thead><tr><th>Product</th><th>Category</th><th>Current Stock</th><th>Min Level</th><th>Suggested Order</th><th>Status</th></tr></thead>
                <tbody>
                  {lowStockProducts.map(p => (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 600 }}>{p.name}</td><td>{p.category}</td>
                      <td style={{ fontWeight: 700, color: p.current_stock === 0 ? 'var(--danger)' : 'var(--warning)' }}>{p.current_stock} {p.unit}</td>
                      <td>{p.min_stock_level}</td>
                      <td style={{ fontWeight: 600, color: 'var(--primary-light)' }}>{p.max_stock_level - p.current_stock} {p.unit}</td>
                      <td><span className={`badge ${p.current_stock === 0 ? 'badge-danger' : 'badge-warning'}`}>{p.current_stock === 0 ? 'OUT OF STOCK' : 'LOW STOCK'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {activeReport === 'valuation' && (
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header"><h3>Category-wise Valuation</h3></div>
            <div className="card-body" style={{ height: 300 }}>
              {catData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart><Pie data={catData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} innerRadius={55} paddingAngle={4} label={({ name, value }) => `${name}: ₹${value.toLocaleString('en-IN')}`}>{catData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip formatter={v => `₹${v.toLocaleString('en-IN')}`} /></PieChart>
                </ResponsiveContainer>
              ) : <div className="empty-state"><p>No data</p></div>}
            </div>
          </div>
          <div className="card">
            <div className="card-header"><h3>All Products Valuation</h3></div>
            <div className="card-body" style={{ padding: 0 }}>
              <table className="data-table">
                <thead><tr><th>Product</th><th>Stock</th><th>Unit Price</th><th>Total Value</th></tr></thead>
                <tbody>
                  {products.sort((a, b) => (b.current_stock * b.unit_price) - (a.current_stock * a.unit_price)).map(p => (
                    <tr key={p.id}><td style={{ fontWeight: 600 }}>{p.name}</td><td>{p.current_stock} {p.unit}</td><td>₹{Number(p.unit_price).toLocaleString('en-IN')}</td><td style={{ fontWeight: 700 }}>₹{(p.current_stock * p.unit_price).toLocaleString('en-IN')}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeReport === 'po' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
            <div className="card"><div className="card-header"><h3>PO by Status</h3></div><div className="card-body" style={{ height: 280 }}>
              {poData.length > 0 ? <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={poData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>{poData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer> : <div className="empty-state"><p>No purchase orders</p></div>}
            </div></div>
            <div className="card"><div className="card-header"><h3>Summary</h3></div><div className="card-body">
              <div style={{ marginBottom: 12 }}><span style={{ color: 'var(--text-secondary)' }}>Total POs:</span> <strong>{orders.length}</strong></div>
              <div style={{ marginBottom: 12 }}><span style={{ color: 'var(--text-secondary)' }}>Total Value:</span> <strong>₹{orders.reduce((s, o) => s + Number(o.total_amount), 0).toLocaleString('en-IN')}</strong></div>
              <div style={{ marginBottom: 12 }}><span style={{ color: 'var(--text-secondary)' }}>Pending:</span> <strong>{orders.filter(o => ['draft','sent','approved'].includes(o.status)).length}</strong></div>
              <div><span style={{ color: 'var(--text-secondary)' }}>Completed:</span> <strong>{orders.filter(o => o.status === 'completed').length}</strong></div>
            </div></div>
          </div>
        </div>
      )}
    </div>
  );
}
