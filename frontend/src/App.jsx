import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard  from './pages/Dashboard';
import Interns    from './pages/Interns';
import InternForm from './pages/InternForm';
import Tasks      from './pages/Tasks';
import TaskForm   from './pages/TaskForm';
import Attendance from './pages/Attendance';

function App() {
  return (
    <Router>
      <Navbar />
      <main className="container-fluid mt-4 px-4 pb-5">
        <Routes>
          <Route path="/"               element={<Dashboard />} />
          <Route path="/interns"        element={<Interns />} />
          <Route path="/interns/add"    element={<InternForm />} />
          <Route path="/interns/edit/:id" element={<InternForm />} />
          <Route path="/tasks"          element={<Tasks />} />
          <Route path="/tasks/add"      element={<TaskForm />} />
          <Route path="/attendance"     element={<Attendance />} />
          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </Router>
  );
}

export default App;
