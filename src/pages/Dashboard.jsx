import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Package, DollarSign, AlertTriangle, FileText, XCircle, ArrowDownLeft, ArrowUpRight, TrendingUp } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

export default function Dashboard() {
  const [stats, setStats] = useState({ totalProducts: 0, stockValue: 0, lowStock: 0, pendingPOs: 0, outOfStock: 0 });
  const [recentTxns, setRecentTxns] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchDashboardData(); }, []);

  const fetchDashboardData = async () => {
    try {
      const [productsRes, posRes, txnsRes] = await Promise.all([
        supabase.from('products').select('*').eq('status', 'active'),
        supabase.from('purchase_orders').select('*').in('status', ['draft', 'sent', 'approved']),
        supabase.from('stock_transactions').select('*, products(name)').order('created_at', { ascending: false }).limit(8)
      ]);

      const products = (productsRes.data || []).map(p => ({
        ...p,
        current_stock: Number(p.current_stock),
        min_stock_level: Number(p.min_stock_level),
        max_stock_level: Number(p.max_stock_level),
        unit_price: Number(p.unit_price),
        selling_price: p.selling_price ? Number(p.selling_price) : null
      }));

      const totalProducts = products.length;
      const stockValue = products.reduce((sum, p) => sum + (p.current_stock * p.unit_price), 0);
      const lowStock = products.filter(p => p.current_stock > 0 && p.current_stock <= p.min_stock_level).length;
      const outOfStock = products.filter(p => p.current_stock <= 0).length;
      const pendingPOs = (posRes.data || []).length;

      setStats({ totalProducts, stockValue, lowStock, pendingPOs, outOfStock });
      setRecentTxns((txnsRes.data || []).map(t => ({ ...t, quantity: Number(t.quantity), previous_stock: Number(t.previous_stock), new_stock: Number(t.new_stock) })));
      setLowStockItems(products.filter(p => p.current_stock <= p.min_stock_level).slice(0, 5));

      const catMap = {};
      products.forEach(p => { catMap[p.category] = (catMap[p.category] || 0) + 1; });
      setCategoryData(Object.entries(catMap).map(([name, value]) => ({ name, value })));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon blue"><Package size={24} /></div>
          <div className="stat-info"><h4>Total Products</h4><div className="stat-value">{stats.totalProducts}</div></div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon green"><DollarSign size={24} /></div>
          <div className="stat-info"><h4>Stock Value</h4><div className="stat-value">₹{stats.stockValue.toLocaleString('en-IN')}</div></div>
        </div>
        <div className="stat-card amber">
          <div className="stat-icon amber"><AlertTriangle size={24} /></div>
          <div className="stat-info"><h4>Low Stock Items</h4><div className="stat-value">{stats.lowStock}</div></div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon purple"><FileText size={24} /></div>
          <div className="stat-info"><h4>Pending POs</h4><div className="stat-value">{stats.pendingPOs}</div></div>
        </div>
        <div className="stat-card red">
          <div className="stat-icon red"><XCircle size={24} /></div>
          <div className="stat-info"><h4>Out of Stock</h4><div className="stat-value">{stats.outOfStock}</div></div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header"><h3>Products by Category</h3></div>
          <div className="card-body" style={{ height: 280 }}>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%"
                    outerRadius={90} innerRadius={50} paddingAngle={4} label={({ name, value }) => `${name}: ${value}`}>
                    {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="empty-state"><p>No products yet</p></div>}
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3>Low Stock Alerts</h3></div>
          <div className="card-body" style={{ padding: 0 }}>
            {lowStockItems.length > 0 ? (
              <table className="data-table">
                <thead><tr><th>Product</th><th>Stock</th><th>Min</th><th>Status</th></tr></thead>
                <tbody>
                  {lowStockItems.map(item => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 600 }}>{item.name}</td>
                      <td>{item.current_stock}</td>
                      <td>{item.min_stock_level}</td>
                      <td>
                        <span className={`badge ${item.current_stock <= 0 ? 'badge-danger' : 'badge-warning'}`}>
                          {item.current_stock <= 0 ? 'Out of Stock' : 'Low Stock'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <div className="empty-state" style={{ padding: 32 }}><p>All stock levels are healthy! ✅</p></div>}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-header"><h3>Recent Transactions</h3></div>
        <div className="card-body" style={{ padding: 0 }}>
          {recentTxns.length > 0 ? (
            <table className="data-table">
              <thead><tr><th>ID</th><th>Product</th><th>Type</th><th>Qty</th><th>Date</th></tr></thead>
              <tbody>
                {recentTxns.map(txn => (
                  <tr key={txn.id}>
                    <td><code style={{ fontSize: 12 }}>{txn.transaction_id}</code></td>
                    <td>{txn.products?.name || '—'}</td>
                    <td>
                      <span className={`badge ${txn.transaction_type === 'stock_in' ? 'badge-success' : txn.transaction_type === 'stock_out' ? 'badge-danger' : 'badge-info'}`}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        {txn.transaction_type === 'stock_in' ? <ArrowDownLeft size={12} /> : <ArrowUpRight size={12} />}
                        {txn.transaction_type.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{txn.quantity}</td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                      {new Date(txn.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <div className="empty-state"><TrendingUp /><h4>No transactions yet</h4><p>Start by adding products and recording stock movements</p></div>}
        </div>
      </div>
    </div>
  );
}
