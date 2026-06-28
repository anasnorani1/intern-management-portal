import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getTasks, updateTask } from '../services/taskService';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert    from '../components/ErrorAlert';

const STATUS_CONFIG = {
  pending:     { label: 'Pending',     badge: 'warning', textDark: true  },
  in_progress: { label: 'In Progress', badge: 'info',    textDark: true  },
  completed:   { label: 'Completed',   badge: 'success', textDark: false },
};

function Tasks() {
  const [tasks,       setTasks]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);
  const [statusFilter,setStatusFilter]= useState('');
  const [updatingId,  setUpdatingId]  = useState(null);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const res = await getTasks(params);
      setTasks(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      setUpdatingId(taskId);
      const res = await updateTask(taskId, { status: newStatus });
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...res.data } : t));
    } catch (err) {
      alert(`Update failed: ${err.message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  // Summary counts for filter bar
  const counts = tasks.reduce((acc, t) => {
    acc[t.status] = (acc[t.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div>
      {/* ── Header ────────────────────────────────────────── */}
      <div className="d-flex justify-content-between align-items-center page-header">
        <div>
          <h2 className="mb-0"><i className="bi bi-list-task me-2 text-primary"></i>Tasks</h2>
          <small className="text-muted">{tasks.length} task{tasks.length !== 1 ? 's' : ''}</small>
        </div>
        <Link to="/tasks/add" className="btn btn-primary">
          <i className="bi bi-plus-circle me-1"></i>Assign Task
        </Link>
      </div>

      {/* ── Filter bar ────────────────────────────────────── */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {[['', 'All Tasks'], ['pending', 'Pending'], ['in_progress', 'In Progress'], ['completed', 'Completed']].map(
          ([val, lbl]) => (
            <button
              key={val}
              className={`btn btn-sm ${statusFilter === val ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => setStatusFilter(val)}
            >
              {lbl}
              {val && counts[val] !== undefined && (
                <span className="ms-1 badge bg-white text-primary">{counts[val]}</span>
              )}
            </button>
          )
        )}
      </div>

      {/* ── Content ───────────────────────────────────────── */}
      {error && <ErrorAlert message={error} onRetry={fetchTasks} />}

      {loading ? (
        <LoadingSpinner />
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <i className="bi bi-clipboard-x"></i>
          <p className="fw-semibold mb-1">No tasks found</p>
          <small>{statusFilter ? 'Try a different status filter.' : 'Assign a task to an intern to get started.'}</small>
          {!statusFilter && (
            <Link to="/tasks/add" className="btn btn-primary mt-3">
              <i className="bi bi-plus-circle me-1"></i>Assign First Task
            </Link>
          )}
        </div>
      ) : (
        <div className="row g-3">
          {tasks.map(task => {
            const cfg = STATUS_CONFIG[task.status] || STATUS_CONFIG.pending;
            return (
              <div key={task.id} className="col-md-6 col-xl-4">
                <div className={`card shadow-sm h-100 task-card-${task.status}`}>
                  {/* Card header */}
                  <div className="card-header bg-white d-flex justify-content-between align-items-center">
                    <span className={`badge bg-${cfg.badge} ${cfg.textDark ? 'text-dark' : ''}`}>
                      {cfg.label}
                    </span>
                    <small className="text-muted">
                      {new Date(task.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                    </small>
                  </div>

                  {/* Card body */}
                  <div className="card-body">
                    <h6 className="fw-semibold mb-2">{task.title}</h6>
                    {task.description && (
                      <p className="text-muted small mb-3" style={{ lineHeight: 1.4 }}>
                        {task.description}
                      </p>
                    )}
                    <div className="d-flex align-items-center gap-2">
                      <div
                        className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                        style={{ width: 28, height: 28, fontSize: 11 }}
                      >
                        {task.intern_name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="small fw-semibold lh-1">{task.intern_name}</div>
                        <div className="text-muted" style={{ fontSize: 11 }}>{task.department}</div>
                      </div>
                    </div>
                  </div>

                  {/* Status buttons */}
                  <div className="card-footer bg-white p-2">
                    <div className="btn-group btn-group-sm w-100" role="group">
                      {['pending', 'in_progress', 'completed'].map(s => {
                        const c = STATUS_CONFIG[s];
                        const isActive = task.status === s;
                        return (
                          <button
                            key={s}
                            className={`btn ${isActive ? `btn-${c.badge}` : `btn-outline-${c.badge}`} ${c.textDark && isActive ? 'text-dark' : ''}`}
                            onClick={() => !isActive && handleStatusChange(task.id, s)}
                            disabled={isActive || updatingId === task.id}
                          >
                            {updatingId === task.id && !isActive
                              ? <span className="spinner-border spinner-border-sm"></span>
                              : c.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Tasks;
