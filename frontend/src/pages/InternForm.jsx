import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { getInternById, createIntern, updateIntern } from '../services/internService';
import LoadingSpinner from '../components/LoadingSpinner';

const DEPARTMENTS = [
  'Engineering', 'Marketing', 'HR', 'Finance',
  'Design', 'Operations', 'Sales', 'Data Science',
];

const BLANK = { name: '', email: '', department: '', joining_date: '' };

// ── Validation ─────────────────────────────────────────────
function validate(form) {
  const errs = {};
  if (!form.name.trim())
    errs.name = 'Name is required';
  else if (form.name.trim().length < 2)
    errs.name = 'Name must be at least 2 characters';

  if (!form.email.trim())
    errs.email = 'Email address is required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
    errs.email = 'Enter a valid email address';

  if (!form.department)
    errs.department = 'Please select a department';

  if (!form.joining_date)
    errs.joining_date = 'Joining date is required';

  return errs;
}

// ── Component ──────────────────────────────────────────────
function InternForm() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const isEdit   = Boolean(id);

  const [form,        setForm]        = useState(BLANK);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [submitting,  setSubmitting]  = useState(false);
  const [fetching,    setFetching]    = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      try {
        setFetching(true);
        const res    = await getInternById(id);
        const intern = res.data;
        setForm({
          name:         intern.name,
          email:        intern.email,
          department:   intern.department,
          // Strip time portion from ISO date string
          joining_date: intern.joining_date.split('T')[0],
        });
      } catch (err) {
        setServerError(err.message);
      } finally {
        setFetching(false);
      }
    })();
  }, [id, isEdit]);

  const handleChange = ({ target: { name, value } }) => {
    setForm(prev => ({ ...prev, [name]: value }));
    // Clear the error for this field as the user types
    if (fieldErrors[name]) setFieldErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }

    try {
      setSubmitting(true);
      setServerError(null);
      if (isEdit) await updateIntern(id, form);
      else        await createIntern(form);
      navigate('/interns');
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (fetching) return <LoadingSpinner message="Loading intern details..." />;

  return (
    <div>
      {/* ── Header ────────────────────────────────────────── */}
      <div className="d-flex align-items-center page-header">
        <Link to="/interns" className="btn btn-outline-secondary me-3">
          <i className="bi bi-arrow-left"></i>
        </Link>
        <div>
          <h2 className="mb-0">{isEdit ? 'Edit Intern' : 'Add New Intern'}</h2>
          <small className="text-muted">{isEdit ? 'Update intern details' : 'Fill in the form below'}</small>
        </div>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-6">
          <div className="card shadow-sm">
            <div className="card-body p-4">

              {/* Server-level error */}
              {serverError && (
                <div className="alert alert-danger">
                  <i className="bi bi-exclamation-circle me-2"></i>{serverError}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                {/* Name */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Full Name <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    className={`form-control ${fieldErrors.name ? 'is-invalid' : ''}`}
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Alice Johnson"
                    autoFocus
                  />
                  {fieldErrors.name && <div className="invalid-feedback">{fieldErrors.name}</div>}
                </div>

                {/* Email */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Email Address <span className="text-danger">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
                    value={form.email}
                    onChange={handleChange}
                    placeholder="alice@example.com"
                  />
                  {fieldErrors.email && <div className="invalid-feedback">{fieldErrors.email}</div>}
                </div>

                {/* Department */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Department <span className="text-danger">*</span>
                  </label>
                  <select
                    name="department"
                    className={`form-select ${fieldErrors.department ? 'is-invalid' : ''}`}
                    value={form.department}
                    onChange={handleChange}
                  >
                    <option value="">Select a department</option>
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  {fieldErrors.department && <div className="invalid-feedback">{fieldErrors.department}</div>}
                </div>

                {/* Joining Date */}
                <div className="mb-4">
                  <label className="form-label fw-semibold">
                    Joining Date <span className="text-danger">*</span>
                  </label>
                  <input
                    type="date"
                    name="joining_date"
                    className={`form-control ${fieldErrors.joining_date ? 'is-invalid' : ''}`}
                    value={form.joining_date}
                    onChange={handleChange}
                  />
                  {fieldErrors.joining_date && <div className="invalid-feedback">{fieldErrors.joining_date}</div>}
                </div>

                {/* Buttons */}
                <div className="d-grid gap-2">
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting
                      ? <><span className="spinner-border spinner-border-sm me-2"></span>Saving...</>
                      : <><i className={`bi ${isEdit ? 'bi-pencil-square' : 'bi-plus-circle'} me-1`}></i>
                          {isEdit ? 'Update Intern' : 'Add Intern'}</>
                    }
                  </button>
                  <Link to="/interns" className="btn btn-outline-secondary">Cancel</Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InternForm;
