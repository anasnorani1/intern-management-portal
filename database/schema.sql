-- Intern Management Portal - Database Schema
-- Run: psql -U postgres -f schema.sql

-- Create database (run separately if needed)
-- CREATE DATABASE intern_portal;
-- \c intern_portal;

-- Drop tables if they exist (for clean re-run)
DROP TABLE IF EXISTS attendance CASCADE;
DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS interns CASCADE;

-- Interns table
CREATE TABLE interns (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) UNIQUE NOT NULL,
  department  VARCHAR(100) NOT NULL,
  joining_date DATE NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tasks table
CREATE TABLE tasks (
  id          SERIAL PRIMARY KEY,
  intern_id   INTEGER NOT NULL REFERENCES interns(id) ON DELETE CASCADE,
  title       VARCHAR(200) NOT NULL,
  description TEXT,
  status      VARCHAR(20) DEFAULT 'pending'
                CHECK (status IN ('pending', 'in_progress', 'completed')),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Attendance table
CREATE TABLE attendance (
  id         SERIAL PRIMARY KEY,
  intern_id  INTEGER NOT NULL REFERENCES interns(id) ON DELETE CASCADE,
  date       DATE NOT NULL,
  status     VARCHAR(20) NOT NULL
               CHECK (status IN ('present', 'absent', 'leave')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (intern_id, date)   -- one record per intern per day
);

-- Indexes for common queries
CREATE INDEX idx_tasks_intern_id    ON tasks(intern_id);
CREATE INDEX idx_tasks_status       ON tasks(status);
CREATE INDEX idx_attendance_intern  ON attendance(intern_id);
CREATE INDEX idx_attendance_date    ON attendance(date);
CREATE INDEX idx_interns_department ON interns(department);
