import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { Search, Users as UsersIcon, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

const ROLE_COLORS = { admin: 'badge-danger', warehouse_manager: 'badge-success', purchase_manager: 'badge-info', staff: 'badge-default' };

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { profile } = useAuthStore();

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    setLoading(true);
    const { data } = await supabase.from('users').select('*').order('created_at', { ascending: false });
    setUsers(data || []);
    setLoading(false);
  };

  const updateRole = async (userId, newRole) => {
    if (userId === profile?.id) { toast.error("Can't change your own role"); return; }
    const { error } = await supabase.from('users').update({ role: newRole }).eq('id', userId);
    if (error) toast.error(error.message);
    else { toast.success('Role updated'); fetchUsers(); }
  };

  const toggleStatus = async (userId, currentStatus) => {
    if (userId === profile?.id) { toast.error("Can't deactivate yourself"); return; }
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    const { error } = await supabase.from('users').update({ status: newStatus }).eq('id', userId);
    if (error) toast.error(error.message);
    else { toast.success(`User ${newStatus}`); fetchUsers(); }
  };

  const filtered = users.filter(u => u.full_name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()));

  if (profile?.role !== 'admin') {
    return <div className="empty-state" style={{ marginTop: 60 }}><Shield size={48} /><h4>Access Denied</h4><p>Only admins can manage users</p></div>;
  }

  return (
    <div>
      <div className="toolbar">
        <div className="search-box"><Search /><input placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} /></div>
      </div>

      {loading ? <div className="loading-spinner"><div className="spinner"></div></div> : filtered.length === 0 ? (
        <div className="empty-state"><UsersIcon size={48} /><h4>No users</h4></div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="table-container desktop-only">
            <table className="data-table">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 600 }}>{u.full_name}{u.id === profile?.id && <span style={{ fontSize: 11, color: 'var(--primary-light)', marginLeft: 6 }}>(You)</span>}</td>
                    <td>{u.email}</td>
                    <td>
                      <select className="form-select" style={{ width: 170, padding: '4px 8px', fontSize: 13 }} value={u.role}
                        onChange={e => updateRole(u.id, e.target.value)} disabled={u.id === profile?.id}>
                        <option value="admin">Admin</option>
                        <option value="warehouse_manager">Warehouse Manager</option>
                        <option value="purchase_manager">Purchase Manager</option>
                        <option value="staff">Staff</option>
                      </select>
                    </td>
                    <td><span className={`badge ${u.status === 'active' ? 'badge-success' : 'badge-danger'}`}>{u.status?.toUpperCase()}</span></td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{new Date(u.created_at).toLocaleDateString('en-IN')}</td>
                    <td>
                      <button className={`btn btn-sm ${u.status === 'active' ? 'btn-danger' : 'btn-success'}`}
                        onClick={() => toggleStatus(u.id, u.status)} disabled={u.id === profile?.id}>
                        {u.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="mobile-only">
            {filtered.map(u => (
              <div key={u.id} className="mobile-card">
                <div className="mobile-card-header">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>
                      {u.full_name}
                      {u.id === profile?.id && <span style={{ fontSize: 11, color: 'var(--primary-light)', marginLeft: 6 }}>(You)</span>}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{u.email}</div>
                  </div>
                  <span className={`badge ${u.status === 'active' ? 'badge-success' : 'badge-danger'}`}>{u.status?.toUpperCase()}</span>
                </div>
                <div className="mobile-card-body">
                  <div className="mobile-card-row">
                    <span className="mobile-card-label">Role</span>
                    <select className="form-select" style={{ width: '100%', maxWidth: 200, padding: '6px 10px', fontSize: 13 }} value={u.role}
                      onChange={e => updateRole(u.id, e.target.value)} disabled={u.id === profile?.id}>
                      <option value="admin">Admin</option>
                      <option value="warehouse_manager">Warehouse Manager</option>
                      <option value="purchase_manager">Purchase Manager</option>
                      <option value="staff">Staff</option>
                    </select>
                  </div>
                  <div className="mobile-card-row">
                    <span className="mobile-card-label">Joined</span>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{new Date(u.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                  </div>
                </div>
                <div className="mobile-card-actions">
                  <button className={`btn btn-sm ${u.status === 'active' ? 'btn-danger' : 'btn-success'}`}
                    onClick={() => toggleStatus(u.id, u.status)} disabled={u.id === profile?.id}
                    style={{ flex: 1, justifyContent: 'center' }}>
                    {u.status === 'active' ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
