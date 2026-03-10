import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import { HiOutlineDocument, HiOutlineDownload, HiOutlineLockClosed } from 'react-icons/hi';

export default function SharedDocumentPage() {
  const { token } = useParams();
  const [doc, setDoc] = useState(null);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [allowDownload, setAllowDownload] = useState(false);

  useEffect(() => {
    accessShared();
  }, [token]);

  const accessShared = async (pwd = null) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.post(`/share/${token}`, { password: pwd });
      setDoc(res.data.document);
      setAllowDownload(res.data.allow_download);
      setNeedsPassword(false);
    } catch (err) {
      if (err.response?.data?.password_required) {
        setNeedsPassword(true);
      } else {
        setError(err.response?.data?.error || 'Failed to access shared document.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    accessShared(password);
  };

  const handleDownload = () => {
    window.open(`/api/share/${token}/download`, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-surface-950 flex items-center justify-center p-4">
        <div className="glass-card p-12 text-center max-w-md">
          <HiOutlineDocument className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-white mb-2">Access Denied</h1>
          <p className="text-surface-400">{error}</p>
        </div>
      </div>
    );
  }

  if (needsPassword) {
    return (
      <div className="min-h-screen bg-surface-950 flex items-center justify-center p-4">
        <div className="glass-card p-8 w-full max-w-md animate-slide-up">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary-500/10 mb-4">
              <HiOutlineLockClosed className="w-7 h-7 text-primary-400" />
            </div>
            <h1 className="text-xl font-bold text-white">Password Required</h1>
            <p className="text-surface-400 mt-1">This document is password protected.</p>
          </div>
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" placeholder="Enter password" required />
            <button type="submit" className="btn-primary w-full">Access Document</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center p-4">
      <div className="glass-card p-8 w-full max-w-lg animate-slide-up">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary-500/10 mb-4">
            <HiOutlineDocument className="w-7 h-7 text-primary-400" />
          </div>
          <h1 className="text-xl font-bold text-white">Shared Document</h1>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-surface-800/50">
            <p className="text-sm text-surface-500">Filename</p>
            <p className="text-surface-200 font-medium">{doc?.filename}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-surface-800/50">
              <p className="text-sm text-surface-500">Type</p>
              <p className="text-surface-200">{doc?.mimetype}</p>
            </div>
            <div className="p-4 rounded-xl bg-surface-800/50">
              <p className="text-sm text-surface-500">Size</p>
              <p className="text-surface-200">{(doc?.file_size / 1048576).toFixed(2)} MB</p>
            </div>
          </div>
          {doc?.description && (
            <div className="p-4 rounded-xl bg-surface-800/50">
              <p className="text-sm text-surface-500">Description</p>
              <p className="text-surface-200">{doc.description}</p>
            </div>
          )}

          {allowDownload && (
            <button onClick={handleDownload} className="btn-primary w-full flex items-center justify-center gap-2">
              <HiOutlineDownload className="w-5 h-5" /> Download Document
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
