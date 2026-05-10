import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { Plus, Search, Eye, X, FileText, Trash2, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const STATUS_COLORS = { draft: 'badge-default', sent: 'badge-info', approved: 'badge-warning', received: 'badge-success', completed: 'badge-success', cancelled: 'badge-danger' };

export default function PurchaseOrders() {
  const [orders, setOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const { profile, isAdmin } = useAuthStore();
  const [form, setForm] = useState({ supplier_id: '', expected_delivery_date: '', terms_conditions: '', notes: '' });
  const [items, setItems] = useState([{ product_id: '', quantity_ordered: 1, unit_price: 0, tax_percent: 18 }]);

  useEffect(() => { 
    fetchAll(); 
    
    const channel = supabase.channel('po_channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'purchase_orders' }, () => {
        fetchAll(false);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'purchase_order_items' }, () => {
        fetchAll(false);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchAll = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    const [poRes, supRes, prodRes] = await Promise.all([
      supabase.from('purchase_orders').select('*, suppliers(name), purchase_order_items(*, products(name))').order('created_at', { ascending: false }),
      supabase.from('suppliers').select('id, name, contact_person, email, phone, payment_terms').eq('status', 'active'),
      supabase.from('products').select('id, name, unit_price, unit').eq('status', 'active')
    ]);
    setOrders(poRes.data || []);
    setSuppliers(supRes.data || []);
    setProducts((prodRes.data || []).map(p => ({ ...p, unit_price: Number(p.unit_price) })));
    if (showLoader) setLoading(false);
  };

  const addItem = () => setItems([...items, { product_id: '', quantity_ordered: 1, unit_price: 0, tax_percent: 18 }]);
  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i, field, val) => {
    const updated = [...items];
    updated[i][field] = val;
    if (field === 'product_id') {
      const prod = products.find(p => p.id === val);
      if (prod) updated[i].unit_price = prod.unit_price;
    }
    setItems(updated);
  };

  const calcTotal = () => {
    const sub = items.reduce((s, it) => s + it.quantity_ordered * it.unit_price, 0);
    const tax = items.reduce((s, it) => s + (it.quantity_ordered * it.unit_price * it.tax_percent / 100), 0);
    return { sub, tax, total: sub + tax };
  };

  const handleSubmit = async (e, isDraft = false) => {
    if (e && e.preventDefault) e.preventDefault();
    const { sub, tax, total } = calcTotal();
    try {
      const { data: po, error: poErr } = await supabase.from('purchase_orders').insert({
        supplier_id: form.supplier_id, expected_delivery_date: form.expected_delivery_date || null,
        sub_total: sub, tax_amount: tax, total_amount: total,
        terms_conditions: form.terms_conditions || null, notes: form.notes || null,
        status: isDraft ? 'draft' : 'sent',
        created_by: profile?.id
      }).select().single();
      if (poErr) throw poErr;
      const poItems = items.filter(it => it.product_id).map(it => ({
        purchase_order_id: po.id, product_id: it.product_id,
        quantity_ordered: it.quantity_ordered, unit_price: it.unit_price,
        tax_percent: it.tax_percent, total_price: it.quantity_ordered * it.unit_price * (1 + it.tax_percent / 100)
      }));
      if (poItems.length > 0) {
        const { error: itemErr } = await supabase.from('purchase_order_items').insert(poItems);
        if (itemErr) throw itemErr;
      }
      toast.success('Purchase order created');
      setShowModal(false);
      setForm({ supplier_id: '', expected_delivery_date: '', terms_conditions: '', notes: '' });
      setItems([{ product_id: '', quantity_ordered: 1, unit_price: 0, tax_percent: 18 }]);
      fetchAll();
    } catch (err) { toast.error(err.message); }
  };

  const updateStatus = async (id, status) => {
    const { error } = await supabase.from('purchase_orders').update({ status }).eq('id', id);
    if (error) toast.error(error.message);
    else { toast.success(`Status updated to ${status}`); fetchAll(); setShowDetail(null); }
  };

  const downloadPDF = (po) => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(22);
    doc.text('Purchase Order', 14, 22);
    
    doc.setFontSize(11);
    doc.text(`PO Number: ${po.po_number}`, 14, 35);
    doc.text(`Date: ${new Date(po.po_date).toLocaleDateString('en-IN')}`, 14, 42);
    doc.text(`Status: ${po.status.toUpperCase()}`, 14, 49);
    
    doc.text(`Supplier: ${po.suppliers?.name || '—'}`, 130, 35);
    if (po.expected_delivery_date) {
      doc.text(`Expected Delivery: ${new Date(po.expected_delivery_date).toLocaleDateString('en-IN')}`, 130, 42);
    }

    // Items Table
    const tableColumn = ["S.No", "Product", "Qty", "Unit Price", "Tax %", "Amount"];
    const tableRows = [];

    if (po.purchase_order_items && po.purchase_order_items.length > 0) {
      po.purchase_order_items.forEach((item, index) => {
        const itemData = [
          index + 1,
          item.products?.name || '—',
          item.quantity_ordered,
          `Rs ${item.unit_price}`,
          `${item.tax_percent}%`,
          `Rs ${Number(item.total_price).toFixed(2)}`
        ];
        tableRows.push(itemData);
      });
    }

    autoTable(doc, {
      startY: 60,
      head: [tableColumn],
      body: tableRows,
      theme: 'grid',
      headStyles: { fillColor: [30, 58, 138], textColor: [255, 255, 255] },
    });

    const finalY = doc.lastAutoTable.finalY || 60;
    
    doc.setFontSize(10);
    doc.text(`Sub Total: Rs ${Number(po.sub_total).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, 130, finalY + 12);
    doc.text(`Tax Amount: Rs ${Number(po.tax_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, 130, finalY + 19);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`Total: Rs ${Number(po.total_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, 130, finalY + 28);
    
    doc.save(`${po.po_number}.pdf`);
  };

  const filtered = orders.filter(o => {
    const matchSearch = o.po_number?.toLowerCase().includes(search.toLowerCase()) || o.suppliers?.name?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const { sub, tax, total } = calcTotal();
  const selectedSupplier = suppliers.find(s => s.id === form.supplier_id);

  return (
    <div>
      <div className="toolbar">
        <div className="search-box"><Search /><input placeholder="Search POs..." value={search} onChange={e => setSearch(e.target.value)} /></div>
        <select className="form-select" style={{ width: 160 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          {['draft', 'sent', 'approved', 'received', 'completed', 'cancelled'].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
        {isAdmin() && <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={18} />Create PO</button>}
      </div>

      <div className="table-container">
        {loading ? <div className="loading-spinner"><div className="spinner"></div></div> : filtered.length === 0 ? (
          <div className="empty-state"><FileText size={48} /><h4>No purchase orders</h4><p>Create your first purchase order</p></div>
        ) : (
          <table className="data-table">
            <thead><tr><th>PO #</th><th>Supplier</th><th>Date</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(o => (
                <tr key={o.id}>
                  <td><code style={{ fontSize: 12, fontWeight: 700 }}>{o.po_number}</code></td>
                  <td style={{ fontWeight: 600 }}>{o.suppliers?.name || '—'}</td>
                  <td style={{ fontSize: 13 }}>{new Date(o.po_date).toLocaleDateString('en-IN')}</td>
                  <td style={{ fontWeight: 700 }}>₹{Number(o.total_amount).toLocaleString('en-IN')}</td>
                  <td><span className={`badge ${STATUS_COLORS[o.status]}`}>{o.status.toUpperCase()}</span></td>
                  <td><button className="btn btn-sm btn-secondary" onClick={() => setShowDetail(o)}><Eye size={14} /> View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create PO Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>Create Purchase Order</h3><button className="btn-icon btn-secondary" onClick={() => setShowModal(false)}><X size={18} /></button></div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20, color: 'var(--text-secondary)', fontSize: 14 }}>
                  <span><strong>PO Number:</strong> Auto-generated</span>
                  <span><strong>PO Date:</strong> {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                </div>
                <div className="form-grid">
                  <div className="form-group"><label className="form-label">Supplier *</label><select className="form-select" value={form.supplier_id} onChange={e => {
                    const supp = suppliers.find(s => s.id === e.target.value);
                    setForm({ ...form, supplier_id: e.target.value, terms_conditions: supp?.payment_terms || '' });
                  }} required><option value="">Select</option>{suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
                  <div className="form-group"><label className="form-label">Expected Delivery *</label><input className="form-input" type="date" value={form.expected_delivery_date} onChange={e => setForm({ ...form, expected_delivery_date: e.target.value })} required /></div>
                </div>
                {selectedSupplier && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, background: 'var(--bg)', padding: 12, borderRadius: 8, marginBottom: 16, fontSize: 13 }}>
                    <div><strong>Contact:</strong> {selectedSupplier.phone || 'N/A'}</div>
                    <div><strong>Email:</strong> {selectedSupplier.email || 'N/A'}</div>
                  </div>
                )}
                <h4 style={{ margin: '16px 0 8px', fontSize: 14, fontWeight: 600 }}>Order Items</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '30px 2fr 1fr 1fr 1fr 1fr auto', gap: 8, marginBottom: 8, fontWeight: 600, fontSize: 12, color: 'var(--text-secondary)' }}>
                  <div>S.No</div><div>Product</div><div>Qty</div><div>Unit Price</div><div>Tax %</div><div>Amount</div><div>Action</div>
                </div>
                {items.map((item, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '30px 2fr 1fr 1fr 1fr 1fr auto', gap: 8, marginBottom: 8, alignItems: 'center' }}>
                    <div style={{ fontSize: 13, fontWeight: 600, textAlign: 'center' }}>{i + 1}</div>
                    <select className="form-select" value={item.product_id} onChange={e => updateItem(i, 'product_id', e.target.value)} required><option value="">Product</option>{products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
                    <input className="form-input" type="number" min="1" value={item.quantity_ordered} onChange={e => updateItem(i, 'quantity_ordered', e.target.value)} placeholder="Qty" />
                    <input className="form-input" type="number" min="0" step="0.01" value={item.unit_price} onChange={e => updateItem(i, 'unit_price', e.target.value)} placeholder="₹" />
                    <input className="form-input" type="number" min="0" value={item.tax_percent} onChange={e => updateItem(i, 'tax_percent', e.target.value)} placeholder="%" />
                    <div style={{ fontWeight: 600, fontSize: 13 }}>₹{((item.quantity_ordered * item.unit_price) * (1 + item.tax_percent / 100)).toFixed(2)}</div>
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => removeItem(i)} disabled={items.length === 1}><Trash2 size={14} /></button>
                  </div>
                ))}
                <button type="button" className="btn btn-sm btn-secondary" onClick={addItem} style={{ marginBottom: 16 }}><Plus size={14} /> Add Item</button>
                <div style={{ background: 'var(--border-light)', padding: 16, borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}><span>Subtotal:</span><strong>₹{sub.toLocaleString('en-IN')}</strong></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}><span>Tax:</span><strong>₹{tax.toLocaleString('en-IN')}</strong></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 700, borderTop: '1px solid var(--border)', paddingTop: 8, marginTop: 8 }}><span>Total:</span><span>₹{total.toLocaleString('en-IN')}</span></div>
                </div>
                <div className="form-group" style={{ marginTop: 16 }}>
                  <label className="form-label">Payment Terms</label>
                  <select className="form-select" value={form.terms_conditions} onChange={e => setForm({ ...form, terms_conditions: e.target.value })}>
                    <option value="">Select Terms</option>
                    <option value="Due on Receipt">Due on Receipt</option>
                    <option value="Net 15">Net 15 Days</option>
                    <option value="Net 30">Net 30 Days</option>
                    <option value="Net 60">Net 60 Days</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Notes/Remarks</label>
                  <textarea className="form-textarea" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Additional instructions..." />
                </div>
              </div>
              <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="button" className="btn btn-secondary" onClick={(e) => { e.preventDefault(); if (form.supplier_id) handleSubmit(e, true); else toast.error('Please select a supplier first.'); }}>Save Draft</button>
                <button type="submit" className="btn btn-primary">Create PO</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetail && (
        <div className="modal-overlay" onClick={() => setShowDetail(null)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>PO: {showDetail.po_number}</h3><button className="btn-icon btn-secondary" onClick={() => setShowDetail(null)}><X size={18} /></button></div>
            <div className="modal-body">
              <div className="form-grid" style={{ marginBottom: 16 }}>
                <div><strong>Supplier:</strong> {showDetail.suppliers?.name}</div>
                <div><strong>Status:</strong> <span className={`badge ${STATUS_COLORS[showDetail.status]}`}>{showDetail.status.toUpperCase()}</span></div>
                <div><strong>PO Date:</strong> {new Date(showDetail.po_date).toLocaleDateString('en-IN')}</div>
                <div><strong>Total:</strong> ₹{Number(showDetail.total_amount).toLocaleString('en-IN')}</div>
              </div>
              {showDetail.purchase_order_items?.length > 0 && (
                <table className="data-table">
                  <thead><tr><th>S.No</th><th>Product</th><th>Qty</th><th>Unit Price</th><th>Tax %</th><th>Amount</th></tr></thead>
                  <tbody>
                    {showDetail.purchase_order_items.map((it, idx) => (
                      <tr key={it.id}><td>{idx + 1}</td><td>{it.products?.name}</td><td>{it.quantity_ordered}</td><td>₹{it.unit_price}</td><td>{it.tax_percent}%</td><td>₹{Number(it.total_price).toLocaleString('en-IN')}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => downloadPDF(showDetail)}><Download size={16} /> Download PDF</button>
              <div style={{ flex: 1 }}></div>
              {isAdmin() && showDetail.status === 'draft' && <button className="btn btn-primary" onClick={() => updateStatus(showDetail.id, 'sent')}>Mark as Sent</button>}
              {isAdmin() && showDetail.status === 'sent' && <button className="btn btn-success" onClick={() => updateStatus(showDetail.id, 'approved')}>Approve</button>}
              {isAdmin() && showDetail.status === 'approved' && <button className="btn btn-success" onClick={() => updateStatus(showDetail.id, 'received')}>Mark Received</button>}
              {isAdmin() && showDetail.status === 'received' && <button className="btn btn-primary" onClick={() => updateStatus(showDetail.id, 'completed')}>Complete</button>}
              {isAdmin() && ['draft', 'sent'].includes(showDetail.status) && <button className="btn btn-danger" onClick={() => updateStatus(showDetail.id, 'cancelled')}>Cancel PO</button>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
