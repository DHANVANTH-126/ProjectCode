import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { HiOutlineCloudUpload, HiOutlineDocument, HiOutlineX } from 'react-icons/hi';

export default function UploadPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [form, setForm] = useState({ department: '', tags: '', description: '' });
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) setFile(e.dataTransfer.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return alert('Please select a file.');

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    if (form.department) formData.append('department', form.department);
    if (form.tags) formData.append('tags', JSON.stringify(form.tags.split(',').map(t => t.trim()).filter(Boolean)));
    if (form.description) formData.append('description', form.description);

    try {
      await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      navigate('/documents');
    } catch (err) {
      alert(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Upload Document</h1>
        <p className="text-surface-400 mt-1">Supported formats: PDF, DOCX, JPEG, PNG, GIF, WebP (max 50MB)</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Drop zone */}
        <div
          id="upload-dropzone"
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`glass-card p-12 text-center cursor-pointer transition-all duration-200 ${
            dragActive ? 'border-primary-500 bg-primary-500/5' : 'border-dashed border-2 border-surface-600 hover:border-surface-500'
          }`}
          onClick={() => document.getElementById('file-input').click()}
        >
          <input
            id="file-input"
            type="file"
            onChange={(e) => setFile(e.target.files[0])}
            className="hidden"
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.webp"
          />

          {file ? (
            <div className="flex items-center justify-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary-500/10 flex items-center justify-center">
                <HiOutlineDocument className="w-6 h-6 text-primary-400" />
              </div>
              <div className="text-left">
                <p className="font-medium text-surface-200">{file.name}</p>
                <p className="text-sm text-surface-500">{(file.size / 1048576).toFixed(2)} MB</p>
              </div>
              <button type="button" onClick={(e) => { e.stopPropagation(); setFile(null); }} className="p-2 rounded-lg hover:bg-surface-700 text-surface-400">
                <HiOutlineX className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <>
              <HiOutlineCloudUpload className="w-16 h-16 text-surface-500 mx-auto mb-4" />
              <p className="text-surface-300 font-medium">Drag and drop your file here</p>
              <p className="text-surface-500 text-sm mt-1">or click to browse</p>
            </>
          )}
        </div>

        {/* Metadata fields */}
        <div className="glass-card p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-2">Description</label>
            <textarea
              id="upload-description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field h-24 resize-none"
              placeholder="Brief description of the document..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-300 mb-2">Department</label>
            <input
              id="upload-department"
              type="text"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="input-field"
              placeholder="e.g., Engineering"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-300 mb-2">Tags</label>
            <input
              id="upload-tags"
              type="text"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              className="input-field"
              placeholder="Comma separated tags, e.g., report, Q1, finance"
            />
          </div>
        </div>

        <button
          id="upload-submit"
          type="submit"
          disabled={!file || uploading}
          className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {uploading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <HiOutlineCloudUpload className="w-5 h-5" /> Upload Document
            </>
          )}
        </button>
      </form>
    </div>
  );
}
