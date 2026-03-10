import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { HiOutlineDocument, HiOutlineDownload, HiOutlineTrash, HiOutlineEye } from 'react-icons/hi';

export default function DocumentsPage() {
  const { user } = useAuth();
  const canUpload = ['admin', 'manager', 'contributor'].includes(user?.role);
  const [documents, setDocuments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDocuments();
  }, [page, statusFilter]);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (statusFilter) params.status = statusFilter;
      const res = await api.get('/documents', { params });
      setDocuments(res.data.documents);
      setTotal(res.data.total);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this document?')) return;
    try {
      await api.delete(`/documents/${id}`);
      fetchDocuments();
    } catch (err) {
      alert(err.response?.data?.error || 'Delete failed');
    }
  };

  const handleDownload = async (id, filename) => {
    try {
      const res = await api.get(`/documents/${id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Download failed');
    }
  };

  const statusBadge = (status) => {
    const badges = { draft: 'badge-draft', pending_approval: 'badge-pending', approved: 'badge-approved', rejected: 'badge-rejected' };
    return badges[status] || 'badge-draft';
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Documents</h1>
          <p className="text-surface-400 mt-1">{total} documents found</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="input-field w-44"
          >
            <option value="">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="pending_approval">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          {canUpload && <Link to="/upload" className="btn-primary">Upload</Link>}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
      ) : documents.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <HiOutlineDocument className="w-16 h-16 text-surface-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-surface-300">No documents found</h3>
          {canUpload ? (
            <>
              <p className="text-surface-500 mt-2">Upload your first document to get started.</p>
              <Link to="/upload" className="btn-primary inline-block mt-4">Upload Document</Link>
            </>
          ) : (
            <p className="text-surface-500 mt-2">No approved documents are available yet.</p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {documents.map((doc) => (
            <div key={doc.id} className="glass-card-hover p-5 flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center flex-shrink-0">
                  <HiOutlineDocument className="w-5 h-5 text-primary-400" />
                </div>
                <span className={statusBadge(doc.status)}>{doc.status?.replace('_', ' ')}</span>
              </div>

              <h3 className="font-medium text-surface-200 truncate mb-1">{doc.original_name}</h3>
              <p className="text-xs text-surface-500 mb-3">
                {doc.owner?.name} • {formatSize(doc.file_size)} • v{doc.version}
              </p>

              {doc.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {doc.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="px-2 py-0.5 rounded-md bg-surface-700 text-surface-400 text-xs">{tag}</span>
                  ))}
                </div>
              )}

              <div className="mt-auto flex items-center gap-2 pt-3 border-t border-surface-700/50">
                <Link to={`/documents/${doc.id}`} className="p-2 rounded-lg hover:bg-surface-700 text-surface-400 hover:text-primary-400 transition-colors">
                  <HiOutlineEye className="w-4 h-4" />
                </Link>
                <button onClick={() => handleDownload(doc.id, doc.original_name)} className="p-2 rounded-lg hover:bg-surface-700 text-surface-400 hover:text-emerald-400 transition-colors">
                  <HiOutlineDownload className="w-4 h-4" />
                </button>
                {canUpload && (
                  <button onClick={() => handleDelete(doc.id)} className="p-2 rounded-lg hover:bg-surface-700 text-surface-400 hover:text-red-400 transition-colors ml-auto">
                    <HiOutlineTrash className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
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
