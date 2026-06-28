import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getInterns, deleteIntern } from '../services/internService';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert    from '../components/ErrorAlert';

const DEPARTMENTS = [
  'Engineering', 'Marketing', 'HR', 'Finance',
  'Design', 'Operations', 'Sales', 'Data Science',
];

const DEPT_COLORS = {
  Engineering: 'primary', Marketing: 'success', HR: 'info',
  Finance: 'warning', Design: 'danger', Operations: 'secondary',
  Sales: 'dark', 'Data Science': 'primary',
};

function Interns() {
  const navigate = useNavigate();
  const [interns,      setInterns]      = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);
  const [search,       setSearch]       = useState('');
  const [department,   setDepartment]   = useState('');
  const [deletingId,   setDeletingId]   = useState(null);

  const fetchInterns = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (department)    params.department = department;
      const res = await getInterns(params);
      setInterns(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, department]);

  useEffect(() => {
    // Debounce search by 300ms
    const timer = setTimeout(fetchInterns, 300);
    return () => clearTimeout(timer);
  }, [fetchInterns]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete intern "${name}"? This will also delete their tasks and attendance records.`))
      return;
    try {
      setDeletingId(id);
      await deleteIntern(id);
      setInterns(prev => prev.filter(i => i.id !== id));
    } catch (err) {
      alert(`Delete failed: ${err.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  const clearFilters = () => { setSearch(''); setDepartment(''); };

  return (
    <div>
      {/* ── Header ──────────────────────────────────────────────── */}
      <div className="d-flex justify-content-between align-items-center page-header">
        <div>
          <h2 className="mb-0"><i className="bi bi-people me-2 text-primary"></i>Interns</h2>
          <small className="text-muted">{interns.length} intern{interns.length !== 1 ? 's' : ''} found</small>
        </div>
        <Link to="/interns/add" className="btn btn-primary">
          <i className="bi bi-plus-circle me-1"></i>Add Intern
        </Link>
      </div>

      {/* ── Search & Filter ─────────────────────────────────────── */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-2 align-items-end">
            <div className="col-md-5">
              <label className="form-label small fw-semibold">Search</label>
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <i className="bi bi-search text-muted"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by intern name..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
                {search && (
                  <button className="btn btn-outline-secondary" onClick={() => setSearch('')}>
                    <i className="bi bi-x"></i>
                  </button>
                )}
              </div>
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Department</label>
              <select
                className="form-select"
                value={department}
                onChange={e => setDepartment(e.target.value)}
              >
                <option value="">All Departments</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="col-md-3">
              <button className="btn btn-outline-secondary w-100" onClick={clearFilters}>
                <i className="bi bi-x-circle me-1"></i>Clear Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Content ─────────────────────────────────────────────── */}
      {error && <ErrorAlert message={error} onRetry={fetchInterns} />}

      {loading ? (
        <LoadingSpinner />
      ) : interns.length === 0 ? (
        <div className="empty-state">
          <i className="bi bi-person-x"></i>
          <p className="fw-semibold mb-1">No interns found</p>
          <small>{search || department ? 'Try adjusting your filters.' : 'Get started by adding your first intern.'}</small>
          {!search && !department && (
            <Link to="/interns/add" className="btn btn-primary mt-3">
              <i className="bi bi-plus-circle me-1"></i>Add First Intern
            </Link>
          )}
        </div>
      ) : (
        <div className="card shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Joining Date</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {interns.map((intern, idx) => (
                  <tr key={intern.id}>
                    <td className="text-muted small">{idx + 1}</td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div
                          className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                          style={{ width: 34, height: 34, fontSize: 13 }}
                        >
                          {intern.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="fw-semibold">{intern.name}</span>
                      </div>
                    </td>
                    <td className="text-muted">{intern.email}</td>
                    <td>
                      <span className={`badge bg-${DEPT_COLORS[intern.department] || 'secondary'} bg-opacity-10 text-${DEPT_COLORS[intern.department] || 'secondary'} border border-${DEPT_COLORS[intern.department] || 'secondary'} border-opacity-25`}>
                        {intern.department}
                      </span>
                    </td>
                    <td className="text-muted small">
                      {new Date(intern.joining_date).toLocaleDateString('en-GB', {
                        day: '2-digit', month: 'short', year: 'numeric',
                      })}
                    </td>
                    <td className="text-end">
                      <button
                        className="btn btn-sm btn-outline-primary me-2"
                        title="Edit intern"
                        onClick={() => navigate(`/interns/edit/${intern.id}`)}
                      >
                        <i className="bi bi-pencil-square"></i>
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        title="Delete intern"
                        onClick={() => handleDelete(intern.id, intern.name)}
                        disabled={deletingId === intern.id}
                      >
                        {deletingId === intern.id
                          ? <span className="spinner-border spinner-border-sm"></span>
                          : <i className="bi bi-trash3"></i>}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default Interns;
