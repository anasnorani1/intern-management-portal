const pool = require('../config/db');

const VALID_STATUSES = ['present', 'absent', 'leave'];

// GET /api/attendance?intern_id=&date=
const getAttendance = async (req, res, next) => {
  try {
    const { intern_id, date } = req.query;

    let query = `
      SELECT a.*, i.name AS intern_name, i.department
      FROM attendance a
      JOIN interns i ON a.intern_id = i.id
      WHERE 1=1
    `;
    const params = [];
    let pIdx = 1;

    if (intern_id) {
      query += ` AND a.intern_id = $${pIdx++}`;
      params.push(intern_id);
    }
    if (date) {
      query += ` AND a.date = $${pIdx++}`;
      params.push(date);
    }
    query += ' ORDER BY a.date DESC, i.name ASC';

    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    next(err);
  }
};

// POST /api/attendance  — upsert (insert or update for same intern+date)
const markAttendance = async (req, res, next) => {
  try {
    const { intern_id, date, status } = req.body;

    if (!intern_id || !date || !status)
      return res.status(400).json({ success: false, message: 'intern_id, date, and status are all required' });

    if (!VALID_STATUSES.includes(status))
      return res.status(400).json({ success: false, message: `Invalid status. Use: ${VALID_STATUSES.join(', ')}` });

    const intern = await pool.query('SELECT id FROM interns WHERE id = $1', [intern_id]);
    if (intern.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Intern not found' });

    // ON CONFLICT handles updating if a record already exists for that day
    const result = await pool.query(
      `INSERT INTO attendance (intern_id, date, status)
       VALUES ($1, $2, $3)
       ON CONFLICT (intern_id, date) DO UPDATE SET status = EXCLUDED.status
       RETURNING *`,
      [intern_id, date, status]
    );

    res.status(201).json({ success: true, data: result.rows[0], message: 'Attendance marked successfully' });
  } catch (err) {
    next(err);
  }
};

// GET /api/attendance/summary?intern_id=
const getAttendanceSummary = async (req, res, next) => {
  try {
    const { intern_id } = req.query;

    let query = `
      SELECT
        i.id, i.name, i.department,
        COUNT(a.id)                                       AS total_days,
        COUNT(CASE WHEN a.status = 'present' THEN 1 END) AS present_count,
        COUNT(CASE WHEN a.status = 'absent'  THEN 1 END) AS absent_count,
        COUNT(CASE WHEN a.status = 'leave'   THEN 1 END) AS leave_count
      FROM interns i
      LEFT JOIN attendance a ON i.id = a.intern_id
    `;
    const params = [];
    if (intern_id) {
      query += ' WHERE i.id = $1';
      params.push(intern_id);
    }
    query += ' GROUP BY i.id, i.name, i.department ORDER BY i.name';

    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAttendance, markAttendance, getAttendanceSummary };
