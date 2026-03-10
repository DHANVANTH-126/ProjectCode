import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Link } from 'react-router-dom';
import api from '../services/api';
import {
  HiOutlineUsers,
  HiOutlineDocument,
  HiOutlineClipboardCheck,
  HiOutlineTrendingUp,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineClock,
  HiOutlineDocumentAdd,
} from 'react-icons/hi';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentDocs, setRecentDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      if (user.role === 'admin') {
        const res = await api.get('/admin/dashboard');
        setStats(res.data.stats);
        setRecentDocs(res.data.recent_activity || []);
      } else if (user.role === 'manager') {
        const res = await api.get('/admin/manager-dashboard');
        setStats(res.data.stats);
        setRecentDocs(res.data.recent_documents || []);
      } else {
        const res = await api.get('/documents?limit=5');
        setStats({
          total_documents: res.data.total,
          my_documents: res.data.total,
        });
        setRecentDocs(res.data.documents || []);
      }
    } catch (err) {
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  const statusBadge = (status) => {
    const badges = {
      draft: 'badge-draft',
      pending_approval: 'badge-pending',
      approved: 'badge-approved',
      rejected: 'badge-rejected',
    };
    return badges[status] || 'badge-draft';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="glass-card p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="relative">
          <h1 className="text-3xl font-bold text-white mb-2">
            Welcome back, {user?.name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-surface-400 text-lg">
            {user?.role === 'admin' && 'System overview and management controls'}
            {user?.role === 'manager' && `Department: ${user?.department || 'Not assigned'}`}
            {user?.role === 'contributor' && 'Manage your documents and workflows'}
            {user?.role === 'viewer' && 'Browse and search documents'}
            {user?.role === 'senior_approver' && 'Review and approve pending documents'}
            {user?.role === 'external' && 'Access shared documents'}
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      {user.role === 'admin' && stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="stat-card group hover:border-primary-500/30 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-surface-400 text-sm">Total Users</span>
              <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <HiOutlineUsers className="w-5 h-5 text-primary-400" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white">{stats.total_users}</p>
          </div>

          <div className="stat-card group hover:border-emerald-500/30 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-surface-400 text-sm">Total Documents</span>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <HiOutlineDocument className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white">{stats.total_documents}</p>
          </div>

          <div className="stat-card group hover:border-amber-500/30 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-surface-400 text-sm">Active Workflows</span>
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <HiOutlineClipboardCheck className="w-5 h-5 text-amber-400" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white">{stats.active_workflows}</p>
          </div>

          <div className="stat-card group hover:border-cyan-500/30 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-surface-400 text-sm">Approved</span>
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <HiOutlineTrendingUp className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white">{stats.approved_count}</p>
          </div>
        </div>
      )}

      {user.role === 'manager' && stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="stat-card group hover:border-primary-500/30 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-surface-400 text-sm">Department Documents</span>
              <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center">
                <HiOutlineDocument className="w-5 h-5 text-primary-400" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white">{stats.department_documents}</p>
          </div>
          <div className="stat-card group hover:border-amber-500/30 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-surface-400 text-sm">Pending Approvals</span>
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <HiOutlineClock className="w-5 h-5 text-amber-400" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white">{stats.pending_approvals}</p>
          </div>
        </div>
      )}

      {!['admin', 'manager'].includes(user.role) && stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <span className="text-surface-400 text-sm">My Documents</span>
              <HiOutlineDocument className="w-5 h-5 text-primary-400" />
            </div>
            <p className="text-3xl font-bold text-white">{stats.my_documents || 0}</p>
          </div>
          {['admin', 'manager', 'contributor'].includes(user.role) ? (
            <Link to="/upload" className="stat-card group hover:border-primary-500/30 transition-all cursor-pointer">
              <div className="flex items-center justify-between">
                <span className="text-surface-400 text-sm">Upload New</span>
                <HiOutlineDocumentAdd className="w-5 h-5 text-primary-400 group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-lg font-medium text-primary-400">Upload a document →</p>
            </Link>
          ) : (
            <Link to="/documents" className="stat-card group hover:border-primary-500/30 transition-all cursor-pointer">
              <div className="flex items-center justify-between">
                <span className="text-surface-400 text-sm">Browse</span>
                <HiOutlineDocument className="w-5 h-5 text-primary-400 group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-lg font-medium text-primary-400">Browse documents →</p>
            </Link>
          )}
        </div>
      )}

      {/* Document Status Breakdown (Admin) */}
      {user.role === 'admin' && stats?.documents_by_status && (
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Documents by Status</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-800/50">
              <div className="w-3 h-3 rounded-full bg-surface-400" />
              <div>
                <p className="text-sm text-surface-400">Draft</p>
                <p className="text-xl font-bold text-white">{stats.documents_by_status.draft}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-800/50">
              <div className="w-3 h-3 rounded-full bg-amber-400" />
              <div>
                <p className="text-sm text-surface-400">Pending</p>
                <p className="text-xl font-bold text-white">{stats.documents_by_status.pending_approval}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-800/50">
              <div className="w-3 h-3 rounded-full bg-emerald-400" />
              <div>
                <p className="text-sm text-surface-400">Approved</p>
                <p className="text-xl font-bold text-white">{stats.documents_by_status.approved}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-800/50">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div>
                <p className="text-sm text-surface-400">Rejected</p>
                <p className="text-xl font-bold text-white">{stats.documents_by_status.rejected}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Activity / Documents */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white mb-4">
          {user.role === 'admin' ? 'Recent Activity' : 'Recent Documents'}
        </h2>

        {recentDocs.length === 0 ? (
          <p className="text-surface-500 text-center py-8">No recent activity</p>
        ) : user.role === 'admin' ? (
          <div className="space-y-3">
            {recentDocs.map((log) => (
              <div key={log.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-800/50 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-primary-500/10 flex items-center justify-center">
                  <HiOutlineClipboardCheck className="w-4 h-4 text-primary-400" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-surface-200">
                    <span className="font-medium">{log.user?.name || 'Unknown'}</span>{' '}
                    <span className="text-surface-400">{log.action}</span>
                  </p>
                  <p className="text-xs text-surface-500">{new Date(log.created_at).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {recentDocs.map((doc) => (
              <Link key={doc.id} to={`/documents/${doc.id}`} className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-800/50 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center">
                  <HiOutlineDocument className="w-5 h-5 text-primary-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-surface-200 truncate">{doc.original_name}</p>
                  <p className="text-xs text-surface-500">{new Date(doc.created_at).toLocaleDateString()}</p>
                </div>
                <span className={statusBadge(doc.status)}>{doc.status?.replace('_', ' ')}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
