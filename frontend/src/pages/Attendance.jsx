import React, { useState, useEffect } from 'react';
import { getInterns } from '../services/internService';
import { getAttendance, markAttendance, getAttendanceSummary } from '../services/attendanceService';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert    from '../components/ErrorAlert';

const today = new Date().toISOString().split('T')[0];

const STATUS_CFG = {
  present: { label: 'Present', badge: 'success',  textDark: false, icon: 'bi-check-circle-fill' },
  absent:  { label: 'Absent',  badge: 'danger',   textDark: false, icon: 'bi-x-circle-fill'     },
  leave:   { label: 'Leave',   badge: 'warning',  textDark: true,  icon: 'bi-dash-circle-fill'  },
};

function Attendance() {
  const [activeTab, setActiveTab] = useState('mark');
  const [interns,   setInterns]   = useState([]);
  const [records,   setRecords]   = useState([]);
  const [summary,   setSummary]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(null);
  const [success,   setSuccess]   = useState(null);
  const [submitting,setSubmitting]= useState(false);

  const [form, setForm] = useState({ intern_id: '', date: today, status: 'present' });
  const [filterDate, setFilterDate] = useState(today);

  // Load interns once
  useEffect(() => {
    (async () => {
      try {
        const res = await getInterns();
        setInterns(res.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Load tab-specific data
  useEffect(() => {
    if (activeTab === 'records') loadRecords();
    if (activeTab === 'summary') loadSummary();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, filterDate]);

  const loadRecords = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {};
      if (filterDate) params.date = filterDate;
      const res = await getAttendance(params);
      setRecords(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadSummary = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getAttendanceSummary();
      setSummary(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMark = async (e) => {
    e.preventDefault();
    if (!form.intern_id) { setError('Please select an intern'); return; }

    try {
      setSubmitting(true);
      setError(null);
      await markAttendance({ ...form, intern_id: parseInt(form.intern_id, 10) });
      setSuccess('Attendance marked successfully!');
      setTimeout(() => setSuccess(null), 3500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && activeTab === 'mark') return <LoadingSpinner message="Loading..." />;

  return (
    <div>
      {/* ── Header ────────────────────────────────────────── */}
      <div className="page-header">
        <h2 className="mb-0"><i className="bi bi-calendar-check me-2 text-primary"></i>Attendance</h2>
        <small className="text-muted">Mark and track intern attendance</small>
      </div>

      {/* ── Tabs ──────────────────────────────────────────── */}
      <ul className="nav nav-tabs mb-4">
        {[
          ['mark',    'Mark Attendance',  'bi-pencil-square'],
          ['records', 'View Records',     'bi-table'        ],
          ['summary', 'Summary Report',   'bi-bar-chart'    ],
        ].map(([tab, lbl, icon]) => (
          <li className="nav-item" key={tab}>
            <button
              className={`nav-link ${activeTab === tab ? 'active fw-semibold' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              <i className={`bi ${icon} me-1`}></i>{lbl}
            </button>
          </li>
        ))}
      </ul>

      {/* ── Alerts ────────────────────────────────────────── */}
      {error   && <ErrorAlert message={error} onRetry={() => setError(null)} />}
      {success && (
        <div className="alert alert-success d-flex align-items-center">
          <i className="bi bi-check-circle-fill me-2"></i>{success}
        </div>
      )}

      {/* ══════════════════ Mark Attendance ══════════════════ */}
      {activeTab === 'mark' && (
        <div className="row justify-content-center">
          <div className="col-lg-5">
            <div className="card shadow-sm">
              <div className="card-header bg-white">
                <h5 className="mb-0"><i className="bi bi-pencil-square me-2 text-primary"></i>Mark Attendance</h5>
              </div>
              <div className="card-body p-4">
                {interns.length === 0 ? (
                  <div className="alert alert-warning text-center">No interns found.</div>
                ) : (
                  <form onSubmit={handleMark}>
                    {/* Intern */}
                    <div className="mb-3">
                      <label className="form-label fw-semibold">Intern</label>
                      <select
                        className="form-select"
                        value={form.intern_id}
                        onChange={e => setForm(p => ({ ...p, intern_id: e.target.value }))}
                        required
                      >
                        <option value="">Choose intern...</option>
                        {interns.map(i => (
                          <option key={i.id} value={i.id}>{i.name} ({i.department})</option>
                        ))}
                      </select>
                    </div>

                    {/* Date */}
                    <div className="mb-3">
                      <label className="form-label fw-semibold">Date</label>
                      <input
                        type="date"
                        className="form-control"
                        value={form.date}
                        onChange={e => setForm(p => ({ ...p, date: e.target.value }))}
                        required
                      />
                    </div>

                    {/* Status radio buttons */}
                    <div className="mb-4">
                      <label className="form-label fw-semibold d-block">Status</label>
                      <div className="d-flex gap-3 flex-wrap">
                        {Object.entries(STATUS_CFG).map(([val, cfg]) => (
                          <div className="form-check" key={val}>
                            <input
                              className="form-check-input"
                              type="radio"
                              name="attendance-status"
                              id={`att-${val}`}
                              value={val}
                              checked={form.status === val}
                              onChange={() => setForm(p => ({ ...p, status: val }))}
                            />
                            <label
                              className={`form-check-label fw-semibold text-${cfg.badge}`}
                              htmlFor={`att-${val}`}
                            >
                              <i className={`bi ${cfg.icon} me-1`}></i>{cfg.label}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
                      {submitting
                        ? <><span className="spinner-border spinner-border-sm me-2"></span>Marking...</>
                        : <><i className="bi bi-check-circle me-1"></i>Mark Attendance</>}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════ View Records ══════════════════ */}
      {activeTab === 'records' && (
        <div>
          {/* Date filter */}
          <div className="d-flex align-items-end gap-3 mb-3">
            <div>
              <label className="form-label small fw-semibold">Filter by Date</label>
              <input
                type="date"
                className="form-control"
                value={filterDate}
                onChange={e => setFilterDate(e.target.value)}
              />
            </div>
            <button className="btn btn-outline-secondary" onClick={() => setFilterDate('')}>
              Show All
            </button>
          </div>

          {loading ? <LoadingSpinner /> : records.length === 0 ? (
            <div className="empty-state">
              <i className="bi bi-calendar-x"></i>
              <p className="fw-semibold mb-1">No attendance records found</p>
              <small>{filterDate ? 'No records for this date.' : 'No records yet.'}</small>
            </div>
          ) : (
            <div className="card shadow-sm">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Intern Name</th>
                      <th>Department</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map(r => {
                      const cfg = STATUS_CFG[r.status] || STATUS_CFG.present;
                      return (
                        <tr key={r.id}>
                          <td className="fw-semibold">{r.intern_name}</td>
                          <td className="text-muted">{r.department}</td>
                          <td className="text-muted small">
                            {new Date(r.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </td>
                          <td>
                            <span className={`badge bg-${cfg.badge} ${cfg.textDark ? 'text-dark' : ''}`}>
                              <i className={`bi ${cfg.icon} me-1`}></i>{cfg.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════ Summary Report ══════════════════ */}
      {activeTab === 'summary' && (
        <div>
          {loading ? <LoadingSpinner /> : summary.length === 0 ? (
            <div className="empty-state">
              <i className="bi bi-clipboard-data"></i>
              <p className="fw-semibold mb-1">No attendance data yet</p>
            </div>
          ) : (
            <div className="card shadow-sm">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Intern Name</th>
                      <th>Department</th>
                      <th>Total Days</th>
                      <th>Present</th>
                      <th>Absent</th>
                      <th>Leave</th>
                      <th>Attendance %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.map(row => {
                      const total   = parseInt(row.total_days, 10);
                      const present = parseInt(row.present_count, 10);
                      const pct     = total > 0 ? Math.round((present / total) * 100) : null;
                      return (
                        <tr key={row.id}>
                          <td className="fw-semibold">{row.name}</td>
                          <td className="text-muted">{row.department}</td>
                          <td>{total}</td>
                          <td><span className="badge bg-success">{row.present_count}</span></td>
                          <td><span className="badge bg-danger">{row.absent_count}</span></td>
                          <td><span className="badge bg-warning text-dark">{row.leave_count}</span></td>
                          <td>
                            {pct !== null ? (
                              <div className="d-flex align-items-center gap-2">
                                <div className="progress flex-grow-1" style={{ height: 8 }}>
                                  <div
                                    className={`progress-bar ${pct >= 80 ? 'bg-success' : pct >= 60 ? 'bg-warning' : 'bg-danger'}`}
                                    style={{ width: `${pct}%` }}
                                  ></div>
                                </div>
                                <span className="small fw-semibold">{pct}%</span>
                              </div>
                            ) : (
                              <span className="text-muted small">N/A</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Attendance;
