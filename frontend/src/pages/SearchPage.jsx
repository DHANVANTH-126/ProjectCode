import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { HiOutlineSearch, HiOutlineDocument } from 'react-icons/hi';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({ tags: '', department: '', status: '', from_date: '', to_date: '' });
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setSearched(true);
    try {
      const params = { q: query };
      if (filters.tags) params.tags = filters.tags;
      if (filters.department) params.department = filters.department;
      if (filters.status) params.status = filters.status;
      if (filters.from_date) params.from_date = filters.from_date;
      if (filters.to_date) params.to_date = filters.to_date;

      const res = await api.get('/search', { params });
      setResults(res.data.documents);
      setTotal(res.data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const statusBadge = (s) => ({ draft: 'badge-draft', pending_approval: 'badge-pending', approved: 'badge-approved', rejected: 'badge-rejected' }[s] || 'badge-draft');

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Search Documents</h1>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="glass-card p-6 space-y-4">
        <div className="relative">
          <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-500" />
          <input
            id="search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input-field pl-12 text-lg"
            placeholder="Search by filename, description..."
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <input type="text" value={filters.tags} onChange={(e) => setFilters({ ...filters, tags: e.target.value })} className="input-field" placeholder="Tags (comma separated)" />
          <input type="text" value={filters.department} onChange={(e) => setFilters({ ...filters, department: e.target.value })} className="input-field" placeholder="Department" />
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="input-field">
            <option value="">Any Status</option>
            <option value="draft">Draft</option>
            <option value="pending_approval">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          <div className="flex gap-2">
            <input type="date" value={filters.from_date} onChange={(e) => setFilters({ ...filters, from_date: e.target.value })} className="input-field text-sm" title="From date" />
            <input type="date" value={filters.to_date} onChange={(e) => setFilters({ ...filters, to_date: e.target.value })} className="input-field text-sm" title="To date" />
          </div>
        </div>

        <button id="search-submit" type="submit" className="btn-primary flex items-center gap-2">
          <HiOutlineSearch className="w-4 h-4" /> Search
        </button>
      </form>

      {/* Results */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
      ) : searched ? (
        <>
          <p className="text-surface-400">{total} result{total !== 1 ? 's' : ''} found</p>
          {results.length === 0 ? (
            <div className="glass-card p-16 text-center">
              <HiOutlineSearch className="w-16 h-16 text-surface-600 mx-auto mb-4" />
              <p className="text-surface-400">No documents match your search</p>
            </div>
          ) : (
            <div className="space-y-3">
              {results.map((doc) => (
                <Link key={doc.id} to={`/documents/${doc.id}`} className="glass-card-hover p-5 flex items-center gap-4 block">
                  <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center flex-shrink-0">
                    <HiOutlineDocument className="w-5 h-5 text-primary-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-surface-200 truncate">{doc.original_name}</h3>
                    <p className="text-xs text-surface-500">
                      {doc.owner?.name} • {doc.department || 'N/A'} • {new Date(doc.created_at).toLocaleDateString()}
                    </p>
                    {doc.tags?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {doc.tags.map(t => <span key={t} className="px-2 py-0.5 rounded bg-surface-700 text-surface-400 text-xs">{t}</span>)}
                      </div>
                    )}
                  </div>
                  <span className={statusBadge(doc.status)}>{doc.status?.replace('_', ' ')}</span>
                </Link>
              ))}
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
