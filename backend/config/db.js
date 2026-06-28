const { PGlite } = require('@electric-sql/pglite');
const path = require('path');
const fs   = require('fs');

const DB_DIR = path.join(__dirname, '..', 'pgdata');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

const db = new PGlite(DB_DIR);

// Create tables on first run, then signal ready
const _ready = (async () => {
  await db.waitReady;

  await db.exec(`
    CREATE TABLE IF NOT EXISTS interns (
      id           SERIAL PRIMARY KEY,
      name         VARCHAR(100)  NOT NULL,
      email        VARCHAR(150)  UNIQUE NOT NULL,
      department   VARCHAR(100)  NOT NULL,
      joining_date DATE          NOT NULL,
      created_at   TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id          SERIAL PRIMARY KEY,
      intern_id   INTEGER        NOT NULL REFERENCES interns(id) ON DELETE CASCADE,
      title       VARCHAR(200)   NOT NULL,
      description TEXT           DEFAULT '',
      status      VARCHAR(20)    DEFAULT 'pending'
                    CHECK (status IN ('pending','in_progress','completed')),
      created_at  TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS attendance (
      id         SERIAL PRIMARY KEY,
      intern_id  INTEGER       NOT NULL REFERENCES interns(id) ON DELETE CASCADE,
      date       DATE          NOT NULL,
      status     VARCHAR(20)   NOT NULL
                   CHECK (status IN ('present','absent','leave')),
      created_at TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (intern_id, date)
    );

    CREATE INDEX IF NOT EXISTS idx_tasks_intern ON tasks(intern_id);
    CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
    CREATE INDEX IF NOT EXISTS idx_att_intern   ON attendance(intern_id);
    CREATE INDEX IF NOT EXISTS idx_att_date     ON attendance(date);
    CREATE INDEX IF NOT EXISTS idx_interns_dept ON interns(department);
  `);

  console.log('Database ready (PGlite embedded — no PostgreSQL install required)');

  // Auto-seed with demo data only when the database is empty
  const { rows } = await db.query('SELECT COUNT(*) AS count FROM interns');
  if (parseInt(rows[0].count, 10) === 0) {
    await db.exec(`
      INSERT INTO interns (name, email, department, joining_date) VALUES
        ('Alice Johnson',  'alice@example.com',   'Engineering',  '2024-01-15'),
        ('Bob Smith',      'bob@example.com',     'Marketing',    '2024-02-01'),
        ('Carol White',    'carol@example.com',   'HR',           '2024-01-20'),
        ('David Brown',    'david@example.com',   'Engineering',  '2024-03-01'),
        ('Emma Davis',     'emma@example.com',    'Design',       '2024-02-15'),
        ('Frank Wilson',   'frank@example.com',   'Data Science', '2024-01-10');

      INSERT INTO tasks (intern_id, title, description, status) VALUES
        (1, 'Build REST API',            'Create CRUD endpoints for the user module', 'completed'),
        (1, 'Write Unit Tests',          'Write tests for all API endpoints',         'in_progress'),
        (2, 'Create Marketing Plan',     'Draft Q2 marketing strategy document',      'pending'),
        (3, 'Onboarding Documentation',  'Update the employee handbook',              'completed'),
        (4, 'Database Optimization',     'Identify and fix slow queries',             'pending'),
        (4, 'Code Review',               'Review open PRs for the backend team',      'in_progress'),
        (5, 'UI Design Mockups',         'Create Figma mockups for new features',     'in_progress'),
        (6, 'Data Pipeline Setup',       'Configure ETL pipeline for analytics',      'pending');

      INSERT INTO attendance (intern_id, date, status) VALUES
        (1, CURRENT_DATE,     'present'),
        (2, CURRENT_DATE,     'present'),
        (3, CURRENT_DATE,     'absent'),
        (4, CURRENT_DATE,     'present'),
        (5, CURRENT_DATE,     'leave'),
        (6, CURRENT_DATE,     'present'),
        (1, CURRENT_DATE - 1, 'present'),
        (2, CURRENT_DATE - 1, 'absent'),
        (3, CURRENT_DATE - 1, 'present'),
        (4, CURRENT_DATE - 1, 'present'),
        (5, CURRENT_DATE - 1, 'present'),
        (6, CURRENT_DATE - 1, 'leave');
    `);
    console.log('Sample data seeded');
  }
})();

// Expose a pg pool.query()-compatible interface so all controllers work unchanged
const pool = {
  query: async (sql, params) => {
    await _ready;
    return db.query(sql, params || []);
  },
  connect: async (cb) => {
    await _ready;
    const client = {
      query:   (sql, p) => db.query(sql, p || []),
      release: () => {},
    };
    if (cb) cb(null, client, () => {});
    return client;
  },
  on: () => {},
};

module.exports = pool;
