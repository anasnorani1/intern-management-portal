import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer,
} from 'recharts';
import { getDashboardStats } from '../services/dashboardService';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert    from '../components/ErrorAlert';

// Chart colour palette
const CHART_COLORS = ['#198754', '#0dcaf0', '#ffc107', '#0d6efd', '#6f42c1', '#d63384'];

// ── Stat Card ──────────────────────────────────────────────────────────────
function StatCard({ label, value, icon, color, footer, footerLink }) {
  return (
    <div className={`card stat-card text-white h-100`} style={{ background: color }}>
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <div className="text-white-50 small text-uppercase fw-semibold">{label}</div>
            <div className="display-6 fw-bold mt-1">{value}</div>
          </div>
          <i className={`bi ${icon} fs-1 opacity-25`}></i>
        </div>
      </div>
      <div className="card-footer bg-transparent border-top border-white border-opacity-25">
        {footerLink
          ? <Link to={footerLink} className="text-white-50 text-decoration-none small">{footer} <i className="bi bi-arrow-right"></i></Link>
          : <span className="text-white-50 small">{footer}</span>
        }
      </div>
    </div>
  );
}

// ── Dashboard Page ─────────────────────────────────────────────────────────
function Dashboard() {
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => { fetchStats(); }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getDashboardStats();
      setStats(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;
  if (error)   return <ErrorAlert message={error} onRetry={fetchStats} />;

  const completionPct = stats.totalTasks > 0
    ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
    : 0;

  return (
    <div>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center page-header">
        <div>
          <h2 className="mb-0"><i className="bi bi-speedometer2 me-2 text-primary"></i>Dashboard</h2>
          <small className="text-muted">Overview of all interns and tasks</small>
        </div>
        <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-2">
          <i className="bi bi-shield-check me-1"></i>Administrator
        </span>
      </div>

      {/* ── Stat Cards ─────────────────────────────────────────── */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-xl-3">
          <StatCard
            label="Total Interns" value={stats.totalInterns}
            icon="bi-people-fill" color="linear-gradient(135deg,#0d6efd,#0a58ca)"
            footer="View all interns" footerLink="/interns"
          />
        </div>
        <div className="col-6 col-xl-3">
          <StatCard
            label="Total Tasks" value={stats.totalTasks}
            icon="bi-list-task" color="linear-gradient(135deg,#6f42c1,#59359a)"
            footer="View all tasks" footerLink="/tasks"
          />
        </div>
        <div className="col-6 col-xl-3">
          <StatCard
            label="Completed Tasks" value={stats.completedTasks}
            icon="bi-check-circle-fill" color="linear-gradient(135deg,#198754,#146c43)"
            footer={`${completionPct}% completion rate`}
          />
        </div>
        <div className="col-6 col-xl-3">
          <StatCard
            label="Pending Tasks" value={stats.pendingTasks}
            icon="bi-clock-fill" color="linear-gradient(135deg,#fd7e14,#c96205)"
            footer={`${stats.inProgressTasks} currently in progress`}
          />
        </div>
      </div>

      {/* ── Progress Bar ───────────────────────────────────────── */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="fw-semibold">Overall Task Completion</span>
            <span className="badge bg-success">{completionPct}%</span>
          </div>
          <div className="progress" style={{ height: '10px' }}>
            <div
              className="progress-bar bg-success"
              style={{ width: `${completionPct}%` }}
              role="progressbar"
              aria-valuenow={completionPct}
              aria-valuemin="0"
              aria-valuemax="100"
            ></div>
          </div>
          <div className="d-flex justify-content-between mt-1 small text-muted">
            <span>{stats.completedTasks} completed</span>
            <span>{stats.inProgressTasks} in progress</span>
            <span>{stats.pendingTasks} pending</span>
          </div>
        </div>
      </div>

      {/* ── Charts (Option C: React Charts) ────────────────────── */}
      <div className="row g-3">
        {/* Bar: Interns by Department */}
        <div className="col-lg-7">
          <div className="card shadow-sm h-100">
            <div className="card-header bg-white">
              <h5 className="mb-0"><i className="bi bi-bar-chart-fill me-2 text-primary"></i>Interns by Department</h5>
            </div>
            <div className="card-body">
              {stats.departmentStats.length === 0 ? (
                <div className="empty-state"><i className="bi bi-building"></i><p>No department data</p></div>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={stats.departmentStats} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="value" name="Interns" radius={[6, 6, 0, 0]}>
                      {stats.departmentStats.map((_, index) => (
                        <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Pie: Tasks by Status */}
        <div className="col-lg-5">
          <div className="card shadow-sm h-100">
            <div className="card-header bg-white">
              <h5 className="mb-0"><i className="bi bi-pie-chart-fill me-2 text-purple"></i>Tasks by Status</h5>
            </div>
            <div className="card-body d-flex align-items-center justify-content-center">
              {stats.totalTasks === 0 ? (
                <div className="empty-state"><i className="bi bi-clipboard-x"></i><p>No task data</p></div>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={stats.taskStatusStats.filter(s => s.value > 0)}
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      innerRadius={40}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {stats.taskStatusStats.map((_, index) => (
                        <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
