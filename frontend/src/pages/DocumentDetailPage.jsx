import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import {
  HiOutlineDocument,
  HiOutlineDownload,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineShare,
  HiOutlineClipboardCheck,
  HiOutlineArrowLeft,
} from 'react-icons/hi';

export default function DocumentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [doc, setDoc] = useState(null);
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ description: '', tags: '' });

  // Share modal state
  const [showShare, setShowShare] = useState(false);
  const [shareForm, setShareForm] = useState({ password: '', expires_in_hours: 48, allow_download: true });
  const [shareResult, setShareResult] = useState(null);

  // Workflow modal state
  const [showWorkflow, setShowWorkflow] = useState(false);
  const [approvers, setApprovers] = useState([]);
  const [selectedApprover, setSelectedApprover] = useState('');

  useEffect(() => {
    fetchDocument();
  }, [id]);

  const fetchDocument = async () => {
    try {
      const res = await api.get(`/documents/${id}`);
      setDoc(res.data.document);
      setEditForm({
        description: res.data.document.description || '',
        tags: (res.data.document.tags || []).join(', '),
      });

      // Only fetch workflows for roles that can interact with them
      if (['admin', 'manager', 'senior_approver', 'contributor'].includes(user?.role)) {
        try {
          const wfRes = await api.get('/workflow');
          setWorkflows(wfRes.data.workflows.filter(w => w.document_id === parseInt(id)));
        } catch (wfErr) {
          console.error('Workflows fetch error:', wfErr);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      await api.put(`/documents/${id}`, {
        description: editForm.description,
        tags: editForm.tags.split(',').map(t => t.trim()).filter(Boolean),
      });
      setEditing(false);
      fetchDocument();
    } catch (err) {
      alert(err.response?.data?.error || 'Update failed');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this document permanently?')) return;
    try {
      await api.delete(`/documents/${id}`);
      navigate('/documents');
    } catch (err) {
      alert(err.response?.data?.error || 'Delete failed');
    }
  };

  const handleDownload = async () => {
    try {
      const res = await api.get(`/documents/${id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.original_name;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Download failed');
    }
  };

  const handleShare = async () => {
    try {
      const res = await api.post('/share', {
        document_id: parseInt(id),
        ...shareForm,
      });
      setShareResult(res.data);
    } catch (err) {
      alert(err.response?.data?.error || 'Share failed');
    }
  };

  const handleStartWorkflow = async () => {
    try {
      if (!selectedApprover) {
        alert('Select an approver');
        return;
      }
      await api.post('/workflow/start', {
        document_id: parseInt(id),
        approver_id: parseInt(selectedApprover),
      });
      setShowWorkflow(false);
      fetchDocument();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to start workflow');
    }
  };

  useEffect(() => {
    if (showWorkflow) {
      api.get('/admin/users?role=manager&limit=100')
        .then(res => setApprovers(res.data.users || []))
        .catch(() => setApprovers([]));
    }
  }, [showWorkflow]);

  const statusBadge = (status) => {
    const badges = { draft: 'badge-draft', pending_approval: 'badge-pending', approved: 'badge-approved', rejected: 'badge-rejected', pending: 'badge-pending' };
    return badges[status] || 'badge-draft';
  };

  if (loading) {
    return <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div></div>;
  }

  if (!doc) {
    return <div className="glass-card p-16 text-center"><p className="text-surface-400">Document not found</p></div>;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Back button */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-surface-400 hover:text-surface-200 transition-colors text-sm">
        <HiOutlineArrowLeft className="w-4 h-4" /> Back
      </button>

      {/* Document Info Card */}
      <div className="glass-card p-8">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary-500/10 flex items-center justify-center">
              <HiOutlineDocument className="w-7 h-7 text-primary-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">{doc.original_name}</h1>
              <p className="text-surface-400 mt-1">Uploaded by {doc.owner?.name} • Version {doc.version}</p>
            </div>
          </div>
          <span className={`${statusBadge(doc.status)} text-sm`}>{doc.status?.replace('_', ' ')}</span>
        </div>

        {/* Metadata */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="p-3 rounded-xl bg-surface-800/50">
            <p className="text-xs text-surface-500">Department</p>
            <p className="text-sm font-medium text-surface-200">{doc.department || 'N/A'}</p>
          </div>
          <div className="p-3 rounded-xl bg-surface-800/50">
            <p className="text-xs text-surface-500">File Type</p>
            <p className="text-sm font-medium text-surface-200">{doc.mimetype}</p>
          </div>
          <div className="p-3 rounded-xl bg-surface-800/50">
            <p className="text-xs text-surface-500">Size</p>
            <p className="text-sm font-medium text-surface-200">{(doc.file_size / 1048576).toFixed(2)} MB</p>
          </div>
          <div className="p-3 rounded-xl bg-surface-800/50">
            <p className="text-xs text-surface-500">Uploaded</p>
            <p className="text-sm font-medium text-surface-200">{new Date(doc.created_at).toLocaleDateString()}</p>
          </div>
        </div>

        {/* Description */}
        {editing ? (
          <div className="space-y-4 mb-6">
            <textarea
              value={editForm.description}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              className="input-field h-24 resize-none"
              placeholder="Document description..."
            />
            <input
              type="text"
              value={editForm.tags}
              onChange={(e) => setEditForm({ ...editForm, tags: e.target.value })}
              className="input-field"
              placeholder="Tags (comma separated)"
            />
            <div className="flex gap-2">
              <button onClick={handleUpdate} className="btn-primary">Save</button>
              <button onClick={() => setEditing(false)} className="btn-secondary">Cancel</button>
            </div>
          </div>
        ) : (
          <>
            {doc.description && <p className="text-surface-300 mb-4">{doc.description}</p>}
            {doc.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {doc.tags.map(tag => (
                  <span key={tag} className="px-3 py-1 rounded-lg bg-surface-700 text-surface-300 text-sm">{tag}</span>
                ))}
              </div>
            )}
          </>
        )}

        {/* Action buttons */}
        <div className="flex flex-wrap gap-3 pt-4 border-t border-surface-700/50">
          <button onClick={handleDownload} className="btn-secondary flex items-center gap-2">
            <HiOutlineDownload className="w-4 h-4" /> Download
          </button>
          {(user.role === 'admin' || user.role === 'contributor' || user.role === 'manager') && (
            <>
              <button onClick={() => setEditing(true)} className="btn-secondary flex items-center gap-2">
                <HiOutlinePencil className="w-4 h-4" /> Edit
              </button>
              <button onClick={() => setShowShare(true)} className="btn-secondary flex items-center gap-2">
                <HiOutlineShare className="w-4 h-4" /> Share
              </button>
              {doc.status === 'draft' && (
                <button onClick={() => setShowWorkflow(true)} className="btn-primary flex items-center gap-2">
                  <HiOutlineClipboardCheck className="w-4 h-4" /> Start Approval
                </button>
              )}
              <button onClick={handleDelete} className="btn-danger flex items-center gap-2 ml-auto">
                <HiOutlineTrash className="w-4 h-4" /> Delete
              </button>
            </>
          )}
        </div>
      </div>

      {/* Workflow History */}
      {workflows.length > 0 && (
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Workflow History</h2>
          <div className="space-y-3">
            {workflows.map((wf) => (
              <div key={wf.id} className="flex items-center gap-4 p-4 rounded-xl bg-surface-800/50">
                <span className={statusBadge(wf.status)}>{wf.status}</span>
                <div className="flex-1">
                  <p className="text-sm text-surface-200">
                    Approver: <span className="font-medium">{wf.approver?.name}</span>
                  </p>
                  {wf.comments && <p className="text-xs text-surface-400 mt-1">{wf.comments}</p>}
                </div>
                <p className="text-xs text-surface-500">{new Date(wf.created_at).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Share Modal */}
      {showShare && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => { setShowShare(false); setShareResult(null); }}>
          <div className="glass-card p-8 w-full max-w-md animate-slide-up" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-6">Share Document</h2>
            {shareResult ? (
              <div className="space-y-4">
                <p className="text-surface-300 text-sm">Share link created successfully!</p>
                <input type="text" readOnly value={shareResult.share_url} className="input-field text-sm" onClick={e => e.target.select()} />
                <p className="text-xs text-surface-500">Expires: {new Date(shareResult.expires_at).toLocaleString()}</p>
                <button onClick={() => { navigator.clipboard.writeText(shareResult.share_url); }} className="btn-primary w-full">Copy Link</button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-surface-300 mb-2">Password (optional)</label>
                  <input type="password" value={shareForm.password} onChange={e => setShareForm({ ...shareForm, password: e.target.value })} className="input-field" placeholder="Leave empty for no password" />
                </div>
                <div>
                  <label className="block text-sm text-surface-300 mb-2">Expires in (hours)</label>
                  <input type="number" value={shareForm.expires_in_hours} onChange={e => setShareForm({ ...shareForm, expires_in_hours: parseInt(e.target.value) })} className="input-field" min="1" />
                </div>
                <label className="flex items-center gap-2 text-surface-300 text-sm cursor-pointer">
                  <input type="checkbox" checked={shareForm.allow_download} onChange={e => setShareForm({ ...shareForm, allow_download: e.target.checked })} className="rounded" />
                  Allow download
                </label>
                <div className="flex gap-3">
                  <button onClick={handleShare} className="btn-primary flex-1">Create Link</button>
                  <button onClick={() => setShowShare(false)} className="btn-secondary">Cancel</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Workflow Modal */}
      {showWorkflow && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setShowWorkflow(false)}>
          <div className="glass-card p-8 w-full max-w-md animate-slide-up" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-6">Start Approval Workflow</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-surface-300 mb-2">Select Approver</label>
                <select value={selectedApprover} onChange={e => setSelectedApprover(e.target.value)} className="input-field">
                  <option value="">Choose an approver...</option>
                  {approvers.map(a => (
                    <option key={a.id} value={a.id}>{a.name} ({a.role.replace('_', ' ')})</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3">
                <button onClick={handleStartWorkflow} className="btn-primary flex-1">Submit for Approval</button>
                <button onClick={() => setShowWorkflow(false)} className="btn-secondary">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
