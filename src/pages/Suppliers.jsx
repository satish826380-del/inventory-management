import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Search, Edit2, X, Truck, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';

const emptySupplier = { name: '', contact_person: '', email: '', phone: '', address: '', gst_number: '', pan_number: '', payment_terms: 'Net 30', credit_limit: '', rating: '', notes: '' };

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptySupplier);
  const { isAdmin } = useAuthStore();

  useEffect(() => { 
    fetchSuppliers(); 
    
    const channel = supabase.channel('suppliers_channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'suppliers' }, () => {
        fetchSuppliers(false);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchSuppliers = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    const { data } = await supabase.from('suppliers').select('*').eq('status', 'active').order('created_at', { ascending: false });
    setSuppliers(data || []);
    if (showLoader) setLoading(false);
  };

  const openAdd = () => { setEditing(null); setForm(emptySupplier); setShowModal(true); };
  const openEdit = (s) => {
    setEditing(s);
    setForm({ name: s.name, contact_person: s.contact_person, email: s.email, phone: s.phone, address: s.address, gst_number: s.gst_number || '', pan_number: s.pan_number || '', payment_terms: s.payment_terms, credit_limit: s.credit_limit || '', rating: s.rating || '', notes: s.notes || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, credit_limit: form.credit_limit || null, rating: form.rating || null, gst_number: form.gst_number || null, pan_number: form.pan_number || null };
    try {
      if (editing) {
        const { error } = await supabase.from('suppliers').update(payload).eq('id', editing.id);
        if (error) throw error;
        toast.success('Supplier updated');
      } else {
        const { error } = await supabase.from('suppliers').insert(payload);
        if (error) throw error;
        toast.success('Supplier added');
      }
      setShowModal(false);
      fetchSuppliers();
    } catch (err) { toast.error(err.message); }
  };

  const filtered = suppliers.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.contact_person.toLowerCase().includes(search.toLowerCase()) || s.supplier_id?.toLowerCase().includes(search.toLowerCase()));

  const renderStars = (rating) => {
    if (!rating) return '—';
    return Array.from({ length: 5 }, (_, i) => (
      <Star key={i} size={14} fill={i < rating ? '#F59E0B' : 'none'} stroke={i < rating ? '#F59E0B' : '#D1D5DB'} />
    ));
  };

  return (
    <div>
      <div className="toolbar">
        <div className="search-box"><Search /><input placeholder="Search suppliers..." value={search} onChange={e => setSearch(e.target.value)} /></div>
        {isAdmin() && <button className="btn btn-primary" onClick={openAdd}><Plus size={18} />Add Supplier</button>}
      </div>

      <div className="table-container">
        {loading ? <div className="loading-spinner"><div className="spinner"></div></div> : filtered.length === 0 ? (
          <div className="empty-state"><Truck size={48} /><h4>No suppliers</h4><p>Add suppliers to manage procurement</p></div>
        ) : (
          <table className="data-table">
            <thead><tr><th>ID</th><th>Name</th><th>Contact</th><th>Email</th><th>Phone</th><th>Terms</th><th>Rating</th>{isAdmin() && <th>Actions</th>}</tr></thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id}>
                  <td><code style={{ fontSize: 12 }}>{s.supplier_id}</code></td>
                  <td style={{ fontWeight: 600 }}>{s.name}</td>
                  <td>{s.contact_person}</td>
                  <td><a href={`mailto:${s.email}`} style={{ color: 'var(--primary-light)' }}>{s.email}</a></td>
                  <td>{s.phone}</td>
                  <td><span className="badge badge-info">{s.payment_terms}</span></td>
                  <td><div style={{ display: 'flex', gap: 2 }}>{renderStars(s.rating)}</div></td>
                  {isAdmin() && <td><button className="btn btn-sm btn-secondary" onClick={() => openEdit(s)}><Edit2 size={14} /></button></td>}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editing ? 'Edit Supplier' : 'Add Supplier'}</h3>
              <button className="btn-icon btn-secondary" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group"><label className="form-label">Supplier Name *</label><input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
                  <div className="form-group"><label className="form-label">Contact Person *</label><input className="form-input" value={form.contact_person} onChange={e => setForm({ ...form, contact_person: e.target.value })} required /></div>
                  <div className="form-group"><label className="form-label">Email *</label><input className="form-input" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></div>
                  <div className="form-group"><label className="form-label">Phone *</label><input className="form-input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required /></div>
                  <div className="form-group" style={{ gridColumn: 'span 2' }}><label className="form-label">Address *</label><input className="form-input" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} required /></div>
                  <div className="form-group"><label className="form-label">GST Number</label><input className="form-input" value={form.gst_number} onChange={e => setForm({ ...form, gst_number: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">PAN Number</label><input className="form-input" value={form.pan_number} onChange={e => setForm({ ...form, pan_number: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Payment Terms</label><select className="form-select" value={form.payment_terms} onChange={e => setForm({ ...form, payment_terms: e.target.value })}><option>Net 30</option><option>Net 60</option><option>Net 90</option><option>Immediate</option><option>Advance</option></select></div>
                  <div className="form-group"><label className="form-label">Credit Limit (₹)</label><input className="form-input" type="number" min="0" value={form.credit_limit} onChange={e => setForm({ ...form, credit_limit: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Rating (1-5)</label><input className="form-input" type="number" min="1" max="5" value={form.rating} onChange={e => setForm({ ...form, rating: e.target.value })} /></div>
                </div>
                <div className="form-group"><label className="form-label">Notes</label><textarea className="form-textarea" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Add'} Supplier</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
