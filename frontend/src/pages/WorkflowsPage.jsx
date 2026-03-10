import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { HiOutlineClipboardCheck, HiOutlineCheck, HiOutlineX } from 'react-icons/hi';

export default function WorkflowsPage() {
  const { user } = useAuth();
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [actionModal, setActionModal] = useState(null);
  const [comments, setComments] = useState('');

  useEffect(() => {
    fetchWorkflows();
  }, [statusFilter]);

  const fetchWorkflows = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const res = await api.get('/workflow', { params });
      setWorkflows(res.data.workflows);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action) => {
    try {
      await api.post(`/workflow/${action}`, {
        workflow_id: actionModal.id,
        comments,
      });
      setActionModal(null);
      setComments('');
      fetchWorkflows();
    } catch (err) {
      alert(err.response?.data?.error || 'Action failed');
    }
  };

  const canApprove = ['admin', 'manager', 'senior_approver'].includes(user.role);
  const statusBadge = (s) => ({ pending: 'badge-pending', approved: 'badge-approved', rejected: 'badge-rejected' }[s] || 'badge-draft');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Workflows</h1>
          <p className="text-surface-400 mt-1">Manage document approval workflows</p>
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-40">
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
      ) : workflows.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <HiOutlineClipboardCheck className="w-16 h-16 text-surface-600 mx-auto mb-4" />
          <p className="text-surface-400">No workflows found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {workflows.map((wf) => (
            <div key={wf.id} className="glass-card-hover p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center">
                    <HiOutlineClipboardCheck className="w-5 h-5 text-primary-400" />
                  </div>
                  <div>
                    <h3 className="font-medium text-surface-200">{wf.document?.original_name || 'Unknown Document'}</h3>
                    <p className="text-xs text-surface-500">
                      Submitted by {wf.initiator?.name} • {new Date(wf.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                <span className={statusBadge(wf.status)}>{wf.status}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-surface-400">
                  <span>Approver: <span className="text-surface-200">{wf.approver?.name}</span></span>
                  {wf.document?.department && <span>Dept: <span className="text-surface-200">{wf.document.department}</span></span>}
                </div>

                {wf.status === 'pending' && canApprove && (wf.approver_id === user.id || user.role === 'admin') && (
                  <div className="flex gap-2">
                    <button onClick={() => setActionModal({ ...wf, action: 'approve' })} className="btn-success text-sm py-1.5 px-4 flex items-center gap-1">
                      <HiOutlineCheck className="w-4 h-4" /> Approve
                    </button>
                    <button onClick={() => setActionModal({ ...wf, action: 'reject' })} className="btn-danger text-sm py-1.5 px-4 flex items-center gap-1">
                      <HiOutlineX className="w-4 h-4" /> Reject
                    </button>
                  </div>
                )}
              </div>

              {wf.comments && (
                <p className="mt-3 text-sm text-surface-400 bg-surface-800/50 p-3 rounded-xl">
                  <span className="font-medium">Comments:</span> {wf.comments}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Action Modal */}
      {actionModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setActionModal(null)}>
          <div className="glass-card p-8 w-full max-w-md animate-slide-up" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-4">
              {actionModal.action === 'approve' ? 'Approve Document' : 'Reject Document'}
            </h2>
            <p className="text-surface-400 mb-4">{actionModal.document?.original_name}</p>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              className="input-field h-24 resize-none mb-4"
              placeholder={actionModal.action === 'reject' ? 'Reason for rejection (required)...' : 'Comments (optional)...'}
              required={actionModal.action === 'reject'}
            />
            <div className="flex gap-3">
              <button
                onClick={() => handleAction(actionModal.action)}
                className={actionModal.action === 'approve' ? 'btn-success flex-1' : 'btn-danger flex-1'}
              >
                {actionModal.action === 'approve' ? 'Confirm Approve' : 'Confirm Reject'}
              </button>
              <button onClick={() => setActionModal(null)} className="btn-secondary">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
