import React from 'react';
import { NavLink } from 'react-router-dom';

const links = [
  { to: '/',           label: 'Dashboard',  icon: 'bi-speedometer2' },
  { to: '/interns',    label: 'Interns',    icon: 'bi-people'       },
  { to: '/tasks',      label: 'Tasks',      icon: 'bi-list-task'    },
  { to: '/attendance', label: 'Attendance', icon: 'bi-calendar-check' },
];

function Navbar() {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm">
      <div className="container-fluid px-4">
        {/* Brand */}
        <NavLink className="navbar-brand" to="/">
          <i className="bi bi-briefcase-fill me-2"></i>
          Intern Portal
        </NavLink>

        {/* Mobile toggle */}
        <button
          className="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
          aria-controls="mainNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Links */}
        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav ms-auto gap-1">
            {links.map(({ to, label, icon }) => (
              <li className="nav-item" key={to}>
                <NavLink
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    `nav-link px-3 py-2 ${isActive ? 'active' : ''}`
                  }
                >
                  <i className={`bi ${icon} me-1`}></i>
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
