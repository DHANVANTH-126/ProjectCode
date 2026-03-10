import { useState, useEffect } from 'react';
import api from '../services/api';
import { HiOutlineShieldCheck } from 'react-icons/hi';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [actionFilter, setActionFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchLogs(); }, [page, actionFilter]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 30 };
      if (actionFilter) params.action = actionFilter;
      const res = await api.get('/audit', { params });
      setLogs(res.data.audit_logs);
      setTotal(res.data.total);
      setTotalPages(res.data.totalPages);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const actionColor = (action) => {
    const colors = {
      LOGIN: 'text-blue-400',
      REGISTER: 'text-emerald-400',
      UPLOAD: 'text-purple-400',
      EDIT: 'text-amber-400',
      DELETE: 'text-red-400',
      DOWNLOAD: 'text-cyan-400',
      APPROVE: 'text-emerald-400',
      REJECT: 'text-red-400',
      SHARE: 'text-primary-400',
      WORKFLOW_START: 'text-amber-400',
    };
    return colors[action] || 'text-surface-400';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Audit Logs</h1>
          <p className="text-surface-400 mt-1">{total} entries</p>
        </div>
        <select value={actionFilter} onChange={(e) => { setActionFilter(e.target.value); setPage(1); }} className="input-field w-44">
          <option value="">All Actions</option>
          <option value="LOGIN">Login</option>
          <option value="REGISTER">Register</option>
          <option value="UPLOAD">Upload</option>
          <option value="EDIT">Edit</option>
          <option value="DELETE">Delete</option>
          <option value="DOWNLOAD">Download</option>
          <option value="APPROVE">Approve</option>
          <option value="REJECT">Reject</option>
          <option value="SHARE">Share</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div></div>
      ) : (
        <div className="glass-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-surface-700/50">
                <th className="text-left p-4 text-sm font-medium text-surface-400">Timestamp</th>
                <th className="text-left p-4 text-sm font-medium text-surface-400">User</th>
                <th className="text-left p-4 text-sm font-medium text-surface-400">Action</th>
                <th className="text-left p-4 text-sm font-medium text-surface-400">Details</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-surface-700/30 hover:bg-surface-800/50 transition-colors">
                  <td className="p-4 text-sm text-surface-400">{new Date(log.created_at).toLocaleString()}</td>
                  <td className="p-4 text-sm text-surface-200">{log.user?.name || 'Unknown'}</td>
                  <td className="p-4"><span className={`font-medium text-sm ${actionColor(log.action)}`}>{log.action}</span></td>
                  <td className="p-4 text-sm text-surface-500 max-w-xs truncate">
                    {log.details ? JSON.stringify(log.details) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="btn-secondary text-sm disabled:opacity-50">Previous</button>
          <span className="px-4 py-2 text-surface-400 text-sm">Page {page} of {totalPages}</span>
          <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages} className="btn-secondary text-sm disabled:opacity-50">Next</button>
        </div>
      )}
    </div>
  );
}
