import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createTask } from '../services/taskService';
import { getInterns } from '../services/internService';
import LoadingSpinner from '../components/LoadingSpinner';

const BLANK = { intern_id: '', title: '', description: '', status: 'pending' };

function validate(form) {
  const errs = {};
  if (!form.intern_id)         errs.intern_id = 'Please select an intern';
  if (!form.title.trim())      errs.title     = 'Task title is required';
  else if (form.title.trim().length < 3)
                                errs.title     = 'Title must be at least 3 characters';
  return errs;
}

function TaskForm() {
  const navigate = useNavigate();
  const [form,         setForm]         = useState(BLANK);
  const [fieldErrors,  setFieldErrors]  = useState({});
  const [serverError,  setServerError]  = useState(null);
  const [submitting,   setSubmitting]   = useState(false);
  const [interns,      setInterns]      = useState([]);
  const [loadingInterns, setLoadingInterns] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await getInterns();
        setInterns(res.data);
      } catch (err) {
        setServerError('Failed to load interns: ' + err.message);
      } finally {
        setLoadingInterns(false);
      }
    })();
  }, []);

  const handleChange = ({ target: { name, value } }) => {
    setForm(prev => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }

    try {
      setSubmitting(true);
      setServerError(null);
      await createTask({ ...form, intern_id: parseInt(form.intern_id, 10) });
      navigate('/tasks');
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingInterns) return <LoadingSpinner message="Loading interns..." />;

  return (
    <div>
      {/* ── Header ────────────────────────────────────────── */}
      <div className="d-flex align-items-center page-header">
        <Link to="/tasks" className="btn btn-outline-secondary me-3">
          <i className="bi bi-arrow-left"></i>
        </Link>
        <div>
          <h2 className="mb-0">Assign New Task</h2>
          <small className="text-muted">Fill in the task details below</small>
        </div>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-6">
          <div className="card shadow-sm">
            <div className="card-body p-4">

              {serverError && (
                <div className="alert alert-danger">
                  <i className="bi bi-exclamation-circle me-2"></i>{serverError}
                </div>
              )}

              {interns.length === 0 ? (
                <div className="alert alert-warning text-center">
                  <i className="bi bi-person-x fs-3 d-block mb-2"></i>
                  No interns available.{' '}
                  <Link to="/interns/add" className="alert-link">Add an intern first.</Link>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  {/* Intern */}
                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Assign to Intern <span className="text-danger">*</span>
                    </label>
                    <select
                      name="intern_id"
                      className={`form-select ${fieldErrors.intern_id ? 'is-invalid' : ''}`}
                      value={form.intern_id}
                      onChange={handleChange}
                    >
                      <option value="">Select an intern</option>
                      {interns.map(i => (
                        <option key={i.id} value={i.id}>
                          {i.name} — {i.department}
                        </option>
                      ))}
                    </select>
                    {fieldErrors.intern_id && <div className="invalid-feedback">{fieldErrors.intern_id}</div>}
                  </div>

                  {/* Title */}
                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Task Title <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      name="title"
                      className={`form-control ${fieldErrors.title ? 'is-invalid' : ''}`}
                      value={form.title}
                      onChange={handleChange}
                      placeholder="e.g. Build REST API endpoints"
                    />
                    {fieldErrors.title && <div className="invalid-feedback">{fieldErrors.title}</div>}
                  </div>

                  {/* Description */}
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Description <span className="text-muted fw-normal">(optional)</span></label>
                    <textarea
                      name="description"
                      className="form-control"
                      rows={3}
                      value={form.description}
                      onChange={handleChange}
                      placeholder="Briefly describe what needs to be done..."
                    />
                  </div>

                  {/* Initial Status */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold">Initial Status</label>
                    <div className="d-flex gap-3">
                      {[['pending', 'Pending', 'warning'], ['in_progress', 'In Progress', 'info'], ['completed', 'Completed', 'success']].map(([val, lbl, color]) => (
                        <div className="form-check" key={val}>
                          <input
                            className="form-check-input"
                            type="radio"
                            name="status"
                            id={`status-${val}`}
                            value={val}
                            checked={form.status === val}
                            onChange={handleChange}
                          />
                          <label className={`form-check-label text-${color}`} htmlFor={`status-${val}`}>
                            {lbl}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="d-grid gap-2">
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                      {submitting
                        ? <><span className="spinner-border spinner-border-sm me-2"></span>Assigning...</>
                        : <><i className="bi bi-check-circle me-1"></i>Assign Task</>}
                    </button>
                    <Link to="/tasks" className="btn btn-outline-secondary">Cancel</Link>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TaskForm;
