import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { ArrowDownLeft, ArrowUpRight, Search, Plus, X, ArrowLeftRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function StockManagement() {
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ product_id: '', transaction_type: 'stock_in', quantity: '', supplier_id: '', invoice_number: '', reason: '', destination: '', notes: '' });
  const { profile, isAdmin } = useAuthStore();

  useEffect(() => { 
    fetchAll(); 
    
    const channel = supabase.channel('stock_channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'stock_transactions' }, () => {
        fetchAll(false);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        fetchAll(false);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchAll = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    const [txnRes, prodRes, supRes] = await Promise.all([
      supabase.from('stock_transactions').select('*, products(name, unit)').order('created_at', { ascending: false }),
      supabase.from('products').select('id, name, current_stock, unit').eq('status', 'active').order('name'),
      supabase.from('suppliers').select('id, name').eq('status', 'active')
    ]);
    setTransactions((txnRes.data || []).map(t => ({ ...t, quantity: Number(t.quantity), previous_stock: Number(t.previous_stock), new_stock: Number(t.new_stock) })));
    setProducts((prodRes.data || []).map(p => ({ ...p, current_stock: Number(p.current_stock) })));
    setSuppliers(supRes.data || []);
    if (showLoader) setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        product_id: form.product_id, transaction_type: form.transaction_type, quantity: +form.quantity,
        supplier_id: form.supplier_id || null, invoice_number: form.invoice_number || null,
        reason: form.reason || null, destination: form.destination || null, notes: form.notes || null,
        created_by: profile?.id
      };
      const { error } = await supabase.from('stock_transactions').insert(payload);
      if (error) throw error;
      toast.success(`Stock ${form.transaction_type === 'stock_in' ? 'received' : 'dispatched'} successfully`);
      setShowModal(false);
      setForm({ product_id: '', transaction_type: 'stock_in', quantity: '', supplier_id: '', invoice_number: '', reason: '', destination: '', notes: '' });
      fetchAll();
    } catch (err) { toast.error(err.message); }
  };

  const filtered = transactions.filter(t => {
    const matchSearch = t.transaction_id?.toLowerCase().includes(search.toLowerCase()) || t.products?.name?.toLowerCase().includes(search.toLowerCase());
    const matchType = !typeFilter || t.transaction_type === typeFilter;
    return matchSearch && matchType;
  });

  const getTypeIcon = (type) => {
    if (type === 'stock_in') return <ArrowDownLeft size={14} />;
    if (type === 'stock_out') return <ArrowUpRight size={14} />;
    return <ArrowLeftRight size={14} />;
  };

  const getTypeBadge = (type) => {
    const classes = { stock_in: 'badge-success', stock_out: 'badge-danger', adjustment: 'badge-info', transfer: 'badge-warning' };
    return <span className={`badge ${classes[type] || 'badge-default'}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      {getTypeIcon(type)} {type.replace('_', ' ').toUpperCase()}
    </span>;
  };

  return (
    <div>
      <div className="toolbar">
        <div className="search-box">
          <Search /><input placeholder="Search transactions..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: 180 }} value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
          <option value="">All Types</option>
          <option value="stock_in">Stock In</option>
          <option value="stock_out">Stock Out</option>
          <option value="adjustment">Adjustment</option>
        </select>
        {isAdmin() && <button className="btn btn-success" onClick={() => { setForm(f => ({ ...f, transaction_type: 'stock_in' })); setShowModal(true); }}>
          <ArrowDownLeft size={18} />Stock In
        </button>}
        {isAdmin() && <button className="btn btn-danger" onClick={() => { setForm(f => ({ ...f, transaction_type: 'stock_out' })); setShowModal(true); }}>
          <ArrowUpRight size={18} />Stock Out
        </button>}
      </div>

      {loading ? <div className="loading-spinner"><div className="spinner"></div></div> : filtered.length === 0 ? (
        <div className="empty-state"><ArrowLeftRight size={48} /><h4>No transactions</h4><p>Record stock in/out to see history</p></div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="table-container desktop-only">
            <table className="data-table">
              <thead><tr><th>ID</th><th>Product</th><th>Type</th><th>Qty</th><th>Before</th><th>After</th><th>Reason</th><th>Date</th></tr></thead>
              <tbody>
                {filtered.map(t => (
                  <tr key={t.id}>
                    <td><code style={{ fontSize: 12 }}>{t.transaction_id}</code></td>
                    <td style={{ fontWeight: 600 }}>{t.products?.name || '—'}</td>
                    <td>{getTypeBadge(t.transaction_type)}</td>
                    <td style={{ fontWeight: 700 }}>{t.quantity} <span style={{ fontSize: 11, color: 'var(--text-light)' }}>{t.products?.unit}</span></td>
                    <td>{t.previous_stock}</td>
                    <td style={{ fontWeight: 600, color: t.new_stock > t.previous_stock ? 'var(--success)' : 'var(--danger)' }}>{t.new_stock}</td>
                    <td>{t.reason || '—'}</td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{new Date(t.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="mobile-only">
            {filtered.map(t => (
              <div key={t.id} className="mobile-card">
                <div className="mobile-card-header">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{t.products?.name || '—'}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{t.transaction_id}</div>
                  </div>
                  {getTypeBadge(t.transaction_type)}
                </div>
                <div className="mobile-card-body">
                  <div className="mobile-card-row">
                    <span className="mobile-card-label">Quantity</span>
                    <span style={{ fontWeight: 700 }}>{t.quantity} {t.products?.unit}</span>
                  </div>
                  <div className="mobile-card-row">
                    <span className="mobile-card-label">Stock Change</span>
                    <span>
                      {t.previous_stock} →{' '}
                      <strong style={{ color: t.new_stock > t.previous_stock ? 'var(--success)' : 'var(--danger)' }}>{t.new_stock}</strong>
                    </span>
                  </div>
                  <div className="mobile-card-row">
                    <span className="mobile-card-label">Reason</span>
                    <span>{t.reason || '—'}</span>
                  </div>
                  <div className="mobile-card-row">
                    <span className="mobile-card-label">Date</span>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{new Date(t.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{form.transaction_type === 'stock_in' ? '📦 Stock In (Receiving)' : '📤 Stock Out (Dispatch)'}</h3>
              <button className="btn-icon btn-secondary" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Product *</label>
                  <select className="form-select" value={form.product_id} onChange={e => setForm({ ...form, product_id: e.target.value })} required>
                    <option value="">Select product</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.current_stock} {p.unit})</option>)}
                  </select>
                </div>
                <div className="form-grid">
                  <div className="form-group"><label className="form-label">Quantity *</label><input className="form-input" type="number" min="1" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} required /></div>
                  {form.transaction_type === 'stock_in' && (
                    <div className="form-group"><label className="form-label">Supplier</label><select className="form-select" value={form.supplier_id} onChange={e => setForm({ ...form, supplier_id: e.target.value })}><option value="">Select</option>{suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
                  )}
                  <div className="form-group"><label className="form-label">Invoice #</label><input className="form-input" value={form.invoice_number} onChange={e => setForm({ ...form, invoice_number: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Reason</label>
                    {form.transaction_type === 'stock_out' ? (
                      <select className="form-select" value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })}><option value="">Select</option><option value="sale">Sale</option><option value="production">Production</option><option value="wastage">Wastage</option><option value="return">Return</option></select>
                    ) : <input className="form-input" value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} placeholder="e.g., Regular purchase" />}
                  </div>
                </div>
                <div className="form-group"><label className="form-label">Notes</label><textarea className="form-textarea" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className={`btn ${form.transaction_type === 'stock_in' ? 'btn-success' : 'btn-danger'}`}>
                  {form.transaction_type === 'stock_in' ? 'Receive Stock' : 'Dispatch Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
