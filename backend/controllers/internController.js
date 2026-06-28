const pool = require('../config/db');
const { validationResult } = require('express-validator');

// GET /api/interns?search=&department=
const getAllInterns = async (req, res, next) => {
  try {
    const { search, department } = req.query;

    let query  = 'SELECT * FROM interns WHERE 1=1';
    const params = [];
    let pIdx   = 1;

    if (search) {
      query += ` AND name ILIKE $${pIdx++}`;
      params.push(`%${search}%`);
    }
    if (department) {
      query += ` AND department = $${pIdx++}`;
      params.push(department);
    }
    query += ' ORDER BY created_at DESC';

    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    next(err);
  }
};

// GET /api/interns/:id  (includes the intern's tasks)
const getInternById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const intern = await pool.query('SELECT * FROM interns WHERE id = $1', [id]);
    if (intern.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Intern not found' });

    const tasks = await pool.query(
      'SELECT * FROM tasks WHERE intern_id = $1 ORDER BY created_at DESC',
      [id]
    );

    res.json({ success: true, data: { ...intern.rows[0], tasks: tasks.rows } });
  } catch (err) {
    next(err);
  }
};

// POST /api/interns
const createIntern = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ success: false, message: errors.array()[0].msg });

    const { name, email, department, joining_date } = req.body;

    // Duplicate email check
    const dup = await pool.query('SELECT id FROM interns WHERE email = $1', [email]);
    if (dup.rows.length > 0)
      return res.status(409).json({ success: false, message: 'An intern with this email already exists' });

    const result = await pool.query(
      `INSERT INTO interns (name, email, department, joining_date)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [name, email, department, joining_date]
    );

    res.status(201).json({ success: true, data: result.rows[0], message: 'Intern created successfully' });
  } catch (err) {
    next(err);
  }
};

// PUT /api/interns/:id
const updateIntern = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ success: false, message: errors.array()[0].msg });

    const { id } = req.params;
    const { name, email, department, joining_date } = req.body;

    const exists = await pool.query('SELECT id FROM interns WHERE id = $1', [id]);
    if (exists.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Intern not found' });

    // Duplicate email check — exclude this intern
    const dup = await pool.query(
      'SELECT id FROM interns WHERE email = $1 AND id != $2',
      [email, id]
    );
    if (dup.rows.length > 0)
      return res.status(409).json({ success: false, message: 'An intern with this email already exists' });

    const result = await pool.query(
      `UPDATE interns SET name = $1, email = $2, department = $3, joining_date = $4
       WHERE id = $5 RETURNING *`,
      [name, email, department, joining_date, id]
    );

    res.json({ success: true, data: result.rows[0], message: 'Intern updated successfully' });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/interns/:id
const deleteIntern = async (req, res, next) => {
  try {
    const { id } = req.params;

    const exists = await pool.query('SELECT id FROM interns WHERE id = $1', [id]);
    if (exists.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Intern not found' });

    await pool.query('DELETE FROM interns WHERE id = $1', [id]);
    res.json({ success: true, message: 'Intern deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllInterns, getInternById, createIntern, updateIntern, deleteIntern };
