import { useState, useEffect } from 'react';
import api from '../services/api';
import { HiOutlineUsers, HiOutlinePencil, HiOutlineTrash, HiOutlinePlus } from 'react-icons/hi';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [editModal, setEditModal] = useState(null);
  const [createModal, setCreateModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'contributor', department: '' });

  useEffect(() => { fetchUsers(); }, [page]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users', { params: { page, limit: 20 } });
      setUsers(res.data.users);
      setTotal(res.data.total);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleCreate = async () => {
    try {
      await api.post('/admin/users', form);
      setCreateModal(false);
      setForm({ name: '', email: '', password: '', role: 'contributor', department: '' });
      fetchUsers();
    } catch (err) { alert(err.response?.data?.error || 'Failed'); }
  };

  const handleUpdate = async () => {
    try {
      await api.put(`/admin/users/${editModal.id}`, {
        name: editModal.name,
        role: editModal.role,
        department: editModal.department,
        is_active: editModal.is_active,
      });
      setEditModal(null);
      fetchUsers();
    } catch (err) { alert(err.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this user?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      fetchUsers();
    } catch (err) { alert(err.response?.data?.error || 'Failed'); }
  };

  const roleBadgeColor = (role) => {
    const colors = {
      admin: 'bg-red-500/20 text-red-400',
      manager: 'bg-blue-500/20 text-blue-400',
      senior_approver: 'bg-purple-500/20 text-purple-400',
      contributor: 'bg-emerald-500/20 text-emerald-400',
      viewer: 'bg-surface-600 text-surface-300',
      external: 'bg-amber-500/20 text-amber-400',
    };
    return colors[role] || colors.viewer;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">User Management</h1>
          <p className="text-surface-400 mt-1">{total} users total</p>
        </div>
        <button onClick={() => setCreateModal(true)} className="btn-primary flex items-center gap-2">
          <HiOutlinePlus className="w-4 h-4" /> Add User
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div></div>
      ) : (
        <div className="glass-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-surface-700/50">
                <th className="text-left p-4 text-sm font-medium text-surface-400">Name</th>
                <th className="text-left p-4 text-sm font-medium text-surface-400">Email</th>
                <th className="text-left p-4 text-sm font-medium text-surface-400">Role</th>
                <th className="text-left p-4 text-sm font-medium text-surface-400">Department</th>
                <th className="text-left p-4 text-sm font-medium text-surface-400">Status</th>
                <th className="text-right p-4 text-sm font-medium text-surface-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-surface-700/30 hover:bg-surface-800/50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-xs font-bold">
                        {u.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <span className="text-surface-200 font-medium">{u.name}</span>
                    </div>
                  </td>
                  <td className="p-4 text-surface-400 text-sm">{u.email}</td>
                  <td className="p-4"><span className={`badge ${roleBadgeColor(u.role)}`}>{u.role?.replace('_', ' ')}</span></td>
                  <td className="p-4 text-surface-400 text-sm">{u.department || '—'}</td>
                  <td className="p-4"><span className={`badge ${u.is_active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>{u.is_active ? 'Active' : 'Inactive'}</span></td>
                  <td className="p-4 text-right">
                    <button onClick={() => setEditModal({ ...u })} className="p-2 rounded-lg hover:bg-surface-700 text-surface-400 hover:text-primary-400 transition-colors">
                      <HiOutlinePencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(u.id)} className="p-2 rounded-lg hover:bg-surface-700 text-surface-400 hover:text-red-400 transition-colors">
                      <HiOutlineTrash className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Modal */}
      {createModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setCreateModal(false)}>
          <div className="glass-card p-8 w-full max-w-md animate-slide-up" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-6">Create User</h2>
            <div className="space-y-4">
              <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="input-field" placeholder="Full name" />
              <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="input-field" placeholder="Email" />
              <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} className="input-field" placeholder="Password" />
              <select value={form.role} onChange={e => setForm({...form, role: e.target.value})} className="input-field">
                <option value="contributor">Contributor</option>
                <option value="viewer">Viewer</option>
                <option value="manager">Manager</option>
                <option value="senior_approver">Senior Approver</option>
                <option value="admin">Admin</option>
                <option value="external">External</option>
              </select>
              <input type="text" value={form.department} onChange={e => setForm({...form, department: e.target.value})} className="input-field" placeholder="Department" />
              <div className="flex gap-3">
                <button onClick={handleCreate} className="btn-primary flex-1">Create</button>
                <button onClick={() => setCreateModal(false)} className="btn-secondary">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setEditModal(null)}>
          <div className="glass-card p-8 w-full max-w-md animate-slide-up" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-6">Edit User</h2>
            <div className="space-y-4">
              <input type="text" value={editModal.name} onChange={e => setEditModal({...editModal, name: e.target.value})} className="input-field" placeholder="Full name" />
              <select value={editModal.role} onChange={e => setEditModal({...editModal, role: e.target.value})} className="input-field">
                <option value="contributor">Contributor</option>
                <option value="viewer">Viewer</option>
                <option value="manager">Manager</option>
                <option value="senior_approver">Senior Approver</option>
                <option value="admin">Admin</option>
                <option value="external">External</option>
              </select>
              <input type="text" value={editModal.department || ''} onChange={e => setEditModal({...editModal, department: e.target.value})} className="input-field" placeholder="Department" />
              <label className="flex items-center gap-2 text-surface-300 cursor-pointer">
                <input type="checkbox" checked={editModal.is_active} onChange={e => setEditModal({...editModal, is_active: e.target.checked})} className="rounded" />
                Active
              </label>
              <div className="flex gap-3">
                <button onClick={handleUpdate} className="btn-primary flex-1">Save Changes</button>
                <button onClick={() => setEditModal(null)} className="btn-secondary">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
