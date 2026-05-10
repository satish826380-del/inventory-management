import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { Plus, Search, Edit2, Trash2, X, Package, ArrowDownLeft, ArrowUpRight, Minus } from 'lucide-react';
import toast from 'react-hot-toast';

const UNITS = ['pieces', 'kg', 'grams', 'meters', 'liters', 'boxes', 'sets', 'rolls'];
const CATEGORIES = ['Resistors', 'Capacitors', 'ICs', 'Transistors', 'Diodes', 'Connectors', 'PCBs', 'LEDs', 'Cables', 'Sensors', 'Motors', 'Switches', 'Other'];

const emptyProduct = { name: '', category: '', sub_category: '', description: '', sku: '', barcode: '', unit: 'pieces', min_stock_level: 0, max_stock_level: 0, unit_price: 0, selling_price: '', location: '', status: 'active' };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyProduct);
  const { profile, isAdmin } = useAuthStore();
  const [stockModal, setStockModal] = useState(null);
  const [stockQty, setStockQty] = useState('');
  const [stockReason, setStockReason] = useState('');

  useEffect(() => { 
    fetchProducts(); 
    fetchSuppliers(); 
    
    const channel = supabase.channel('products_channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        fetchProducts(false); // Fetch silently without showing loading spinner
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchProducts = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    const { data } = await supabase.from('products').select('*, suppliers:primary_supplier_id(name)').order('created_at', { ascending: false });
    setProducts((data || []).map(p => ({ ...p, current_stock: Number(p.current_stock), min_stock_level: Number(p.min_stock_level), max_stock_level: Number(p.max_stock_level), unit_price: Number(p.unit_price) })));
    if (showLoader) setLoading(false);
  };

  const fetchSuppliers = async () => {
    const { data } = await supabase.from('suppliers').select('id, name').eq('status', 'active');
    setSuppliers(data || []);
  };

  const openAdd = () => { setEditing(null); setForm(emptyProduct); setShowModal(true); };
  const openEdit = (p) => {
    setEditing(p);
    setForm({ name: p.name, category: p.category, sub_category: p.sub_category || '', description: p.description || '', sku: p.sku || '', barcode: p.barcode || '', unit: p.unit, min_stock_level: p.min_stock_level, max_stock_level: p.max_stock_level, unit_price: p.unit_price, selling_price: p.selling_price || '', location: p.location || '', status: p.status, primary_supplier_id: p.primary_supplier_id || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const maxStock = form.max_stock_level >= form.min_stock_level ? form.max_stock_level : (form.min_stock_level * 3 || 100);
    const payload = {
      ...form,
      max_stock_level: maxStock,
      barcode: form.barcode || null,
      sku: form.sku || null,
      sub_category: form.sub_category || null,
      description: form.description || null,
      location: form.location || null,
      selling_price: form.selling_price || null,
      primary_supplier_id: form.primary_supplier_id || null,
      created_by: profile?.id
    };
    try {
      if (editing) {
        const { error } = await supabase.from('products').update(payload).eq('id', editing.id);
        if (error) throw error;
        toast.success('Product updated');
      } else {
        const { error } = await supabase.from('products').insert(payload);
        if (error) throw error;
        toast.success('Product added');
      }
      setShowModal(false);
      fetchProducts();
    } catch (err) { toast.error(err.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    const { error } = await supabase.from('products').update({ status: 'inactive' }).eq('id', id);
    if (error) toast.error(error.message);
    else { toast.success('Product deactivated'); fetchProducts(); }
  };

  const openStockModal = (product, type) => {
    setStockModal({ product, type });
    setStockQty('');
    setStockReason('');
  };

  const handleStockSubmit = async (e) => {
    e.preventDefault();
    if (!stockModal || !stockQty || Number(stockQty) <= 0) return;
    try {
      const { error } = await supabase.from('stock_transactions').insert({
        product_id: stockModal.product.id,
        transaction_type: stockModal.type,
        quantity: Number(stockQty),
        reason: stockReason || (stockModal.type === 'stock_in' ? 'Restock' : 'Usage'),
        created_by: profile?.id
      });
      if (error) throw error;
      toast.success(stockModal.type === 'stock_in' ? `+${stockQty} added` : `-${stockQty} removed`);
      setStockModal(null);
      fetchProducts();
    } catch (err) { toast.error(err.message); }
  };

  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.product_id?.toLowerCase().includes(search.toLowerCase()) || (p.sku && p.sku.toLowerCase().includes(search.toLowerCase()));
    const matchCat = !catFilter || p.category === catFilter;
    return matchSearch && matchCat;
  });

  const getStockBadge = (p) => {
    if (p.current_stock <= 0) return <span className="badge badge-danger">Out of Stock</span>;
    if (p.current_stock <= p.min_stock_level) return <span className="badge badge-warning">Low Stock</span>;
    return <span className="badge badge-success">In Stock</span>;
  };

  return (
    <div>
      <div className="toolbar">
        <div className="search-box">
          <Search /><input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: 180 }} value={catFilter} onChange={e => setCatFilter(e.target.value)}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        {isAdmin() && <button className="btn btn-primary" onClick={openAdd}><Plus size={18} />Add Product</button>}
      </div>

      {loading ? <div className="loading-spinner"><div className="spinner"></div></div> : filtered.length === 0 ? (
        <div className="empty-state"><Package size={48} /><h4>No products found</h4><p>Add your first product to get started</p></div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="table-container desktop-only">
            <table className="data-table">
              <thead>
                <tr><th>ID</th><th>Name</th><th>Category</th><th>Stock</th><th>Unit Price</th><th>Status</th>{isAdmin() && <th>Actions</th>}</tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id}>
                    <td><code style={{ fontSize: 12 }}>{p.product_id}</code></td>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td>{p.category}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {isAdmin() && (
                          <button onClick={() => openStockModal(p, 'stock_out')} title="Stock Out"
                            style={{ width: 28, height: 28, borderRadius: 6, background: 'var(--danger-light)', color: 'var(--danger)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Minus size={14} />
                          </button>
                        )}
                        <span style={{ fontWeight: 700, fontSize: 15, minWidth: 40, textAlign: 'center' }}>{p.current_stock}</span>
                        {isAdmin() && (
                          <button onClick={() => openStockModal(p, 'stock_in')} title="Stock In"
                            style={{ width: 28, height: 28, borderRadius: 6, background: 'var(--success-light)', color: 'var(--success)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Plus size={14} />
                          </button>
                        )}
                        <span style={{ color: 'var(--text-light)', fontSize: 11 }}>{p.unit}</span>
                      </div>
                    </td>
                    <td>₹{p.unit_price.toLocaleString('en-IN')}</td>
                    <td>{getStockBadge(p)}</td>
                    {isAdmin() && (
                      <td>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button className="btn btn-sm btn-secondary" onClick={() => openEdit(p)}><Edit2 size={14} /></button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p.id)}><Trash2 size={14} /></button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="mobile-only">
            {filtered.map(p => (
              <div key={p.id} className="mobile-card">
                <div className="mobile-card-header">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{p.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{p.product_id} · {p.category}</div>
                  </div>
                  {getStockBadge(p)}
                </div>
                <div className="mobile-card-body">
                  <div className="mobile-card-row">
                    <span className="mobile-card-label">Unit Price</span>
                    <span style={{ fontWeight: 600 }}>₹{p.unit_price.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="mobile-card-row">
                    <span className="mobile-card-label">Stock</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {isAdmin() && (
                        <button onClick={() => openStockModal(p, 'stock_out')}
                          style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--danger-light)', color: 'var(--danger)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Minus size={16} />
                        </button>
                      )}
                      <span style={{ fontWeight: 800, fontSize: 18, minWidth: 40, textAlign: 'center' }}>{p.current_stock}</span>
                      {isAdmin() && (
                        <button onClick={() => openStockModal(p, 'stock_in')}
                          style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--success-light)', color: 'var(--success)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Plus size={16} />
                        </button>
                      )}
                      <span style={{ fontSize: 12, color: 'var(--text-light)' }}>{p.unit}</span>
                    </div>
                  </div>
                </div>
                {isAdmin() && (
                  <div className="mobile-card-actions">
                    <button className="btn btn-sm btn-secondary" onClick={() => openEdit(p)} style={{ flex: 1, justifyContent: 'center' }}><Edit2 size={14} /> Edit</button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p.id)} style={{ flex: 1, justifyContent: 'center' }}><Trash2 size={14} /> Delete</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Stock Modal */}
      {stockModal && (
        <div className="modal-overlay" onClick={() => setStockModal(null)}>
          <div className="modal" style={{ maxWidth: 420 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {stockModal.type === 'stock_in' ? <><ArrowDownLeft size={20} style={{ color: 'var(--success)' }} /> Stock In</> : <><ArrowUpRight size={20} style={{ color: 'var(--danger)' }} /> Stock Out</>}
              </h3>
              <button className="btn-icon btn-secondary" onClick={() => setStockModal(null)}><X size={18} /></button>
            </div>
            <form onSubmit={handleStockSubmit}>
              <div className="modal-body">
                <div style={{ background: 'var(--border-light)', padding: 14, borderRadius: 'var(--radius-sm)', marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div><div style={{ fontWeight: 700 }}>{stockModal.product.name}</div><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{stockModal.product.product_id}</div></div>
                  <div style={{ textAlign: 'right' }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Current</div><div style={{ fontWeight: 800, fontSize: 20 }}>{stockModal.product.current_stock} <span style={{ fontSize: 12, fontWeight: 500 }}>{stockModal.product.unit}</span></div></div>
                </div>
                <div className="form-group">
                  <label className="form-label">{stockModal.type === 'stock_in' ? 'Qty to Add' : 'Qty to Remove'} *</label>
                  <input className="form-input" type="number" min="1" max={stockModal.type === 'stock_out' ? stockModal.product.current_stock : undefined} value={stockQty} onChange={e => setStockQty(e.target.value)} autoFocus required style={{ fontSize: 18, fontWeight: 700, textAlign: 'center' }} />
                  {stockQty && <div style={{ marginTop: 8, fontSize: 13, color: 'var(--text-secondary)', textAlign: 'center' }}>New stock: <strong style={{ color: stockModal.type === 'stock_in' ? 'var(--success)' : 'var(--danger)' }}>{stockModal.type === 'stock_in' ? stockModal.product.current_stock + Number(stockQty) : stockModal.product.current_stock - Number(stockQty)} {stockModal.product.unit}</strong></div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Reason</label>
                  {stockModal.type === 'stock_out' ? (
                    <select className="form-select" value={stockReason} onChange={e => setStockReason(e.target.value)}><option value="">Select</option><option value="sale">Sale</option><option value="production">Production</option><option value="wastage">Wastage</option><option value="return">Return</option></select>
                  ) : <input className="form-input" value={stockReason} onChange={e => setStockReason(e.target.value)} placeholder="e.g., Restock" />}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setStockModal(null)}>Cancel</button>
                <button type="submit" className={`btn ${stockModal.type === 'stock_in' ? 'btn-success' : 'btn-danger'}`}>{stockModal.type === 'stock_in' ? 'Add Stock' : 'Remove Stock'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Product Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>{editing ? 'Edit Product' : 'Add Product'}</h3><button className="btn-icon btn-secondary" onClick={() => setShowModal(false)}><X size={18} /></button></div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group"><label className="form-label">Product Name *</label><input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
                  <div className="form-group"><label className="form-label">Category *</label><select className="form-select" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} required><option value="">Select</option>{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                  <div className="form-group"><label className="form-label">Sub Category</label><input className="form-input" value={form.sub_category} onChange={e => setForm({ ...form, sub_category: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">SKU</label><input className="form-input" value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Unit *</label><select className="form-select" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} required>{UNITS.map(u => <option key={u} value={u}>{u}</option>)}</select></div>
                  <div className="form-group"><label className="form-label">Location</label><input className="form-input" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Min Stock *</label><input className="form-input" type="number" min="0" value={form.min_stock_level} onChange={e => setForm({ ...form, min_stock_level: e.target.value })} required /></div>
                  <div className="form-group"><label className="form-label">Max Stock</label><input className="form-input" type="number" min="0" value={form.max_stock_level} onChange={e => setForm({ ...form, max_stock_level: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Unit Price (₹) *</label><input className="form-input" type="number" min="0" step="0.01" value={form.unit_price} onChange={e => setForm({ ...form, unit_price: e.target.value })} required /></div>
                  <div className="form-group"><label className="form-label">Selling Price (₹)</label><input className="form-input" type="number" min="0" step="0.01" value={form.selling_price} onChange={e => setForm({ ...form, selling_price: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Primary Supplier</label><select className="form-select" value={form.primary_supplier_id || ''} onChange={e => setForm({ ...form, primary_supplier_id: e.target.value })}><option value="">None</option>{suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
                </div>
                <div className="form-group"><label className="form-label">Description</label><textarea className="form-textarea" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Add'} Product</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
