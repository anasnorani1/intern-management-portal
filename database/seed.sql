-- Seed data for Intern Management Portal
-- Run after schema.sql: psql -U postgres -d intern_portal -f seed.sql

INSERT INTO interns (name, email, department, joining_date) VALUES
  ('Alice Johnson',  'alice@example.com',   'Engineering',  '2024-01-15'),
  ('Bob Smith',      'bob@example.com',     'Marketing',    '2024-02-01'),
  ('Carol White',    'carol@example.com',   'HR',           '2024-01-20'),
  ('David Brown',    'david@example.com',   'Engineering',  '2024-03-01'),
  ('Emma Davis',     'emma@example.com',    'Design',       '2024-02-15'),
  ('Frank Wilson',   'frank@example.com',   'Data Science', '2024-01-10');

INSERT INTO tasks (intern_id, title, description, status) VALUES
  (1, 'Build REST API',           'Create CRUD endpoints for the user module', 'completed'),
  (1, 'Write Unit Tests',         'Write tests for all API endpoints',          'in_progress'),
  (2, 'Create Marketing Plan',    'Draft Q2 marketing strategy document',       'pending'),
  (3, 'Onboarding Documentation', 'Update the employee handbook',               'completed'),
  (4, 'Database Optimization',    'Identify and fix slow queries',              'pending'),
  (4, 'Code Review',              'Review PRs for the backend team',            'in_progress'),
  (5, 'UI Design Mockups',        'Create Figma mockups for new features',      'in_progress'),
  (6, 'Data Pipeline Setup',      'Configure ETL pipeline for analytics',       'pending');

INSERT INTO attendance (intern_id, date, status) VALUES
  (1, CURRENT_DATE, 'present'),
  (2, CURRENT_DATE, 'present'),
  (3, CURRENT_DATE, 'absent'),
  (4, CURRENT_DATE, 'present'),
  (5, CURRENT_DATE, 'leave'),
  (6, CURRENT_DATE, 'present'),
  (1, CURRENT_DATE - 1, 'present'),
  (2, CURRENT_DATE - 1, 'absent'),
  (3, CURRENT_DATE - 1, 'present'),
  (4, CURRENT_DATE - 1, 'present'),
  (5, CURRENT_DATE - 1, 'present'),
  (6, CURRENT_DATE - 1, 'leave');
