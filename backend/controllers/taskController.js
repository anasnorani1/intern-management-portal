const pool = require('../config/db');
const { validationResult } = require('express-validator');

const VALID_STATUSES = ['pending', 'in_progress', 'completed'];

// GET /api/tasks?intern_id=&status=
const getAllTasks = async (req, res, next) => {
  try {
    const { intern_id, status } = req.query;

    let query = `
      SELECT t.*, i.name AS intern_name, i.department
      FROM tasks t
      JOIN interns i ON t.intern_id = i.id
      WHERE 1=1
    `;
    const params = [];
    let pIdx = 1;

    if (intern_id) {
      query += ` AND t.intern_id = $${pIdx++}`;
      params.push(intern_id);
    }
    if (status) {
      if (!VALID_STATUSES.includes(status))
        return res.status(400).json({ success: false, message: `Invalid status. Use: ${VALID_STATUSES.join(', ')}` });
      query += ` AND t.status = $${pIdx++}`;
      params.push(status);
    }
    query += ' ORDER BY t.created_at DESC';

    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    next(err);
  }
};

// POST /api/tasks
const createTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ success: false, message: errors.array()[0].msg });

    const { intern_id, title, description = '', status = 'pending' } = req.body;

    if (!VALID_STATUSES.includes(status))
      return res.status(400).json({ success: false, message: `Invalid status. Use: ${VALID_STATUSES.join(', ')}` });

    // Intern must exist
    const intern = await pool.query('SELECT id FROM interns WHERE id = $1', [intern_id]);
    if (intern.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Intern not found' });

    const result = await pool.query(
      `INSERT INTO tasks (intern_id, title, description, status)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [intern_id, title, description, status]
    );

    res.status(201).json({ success: true, data: result.rows[0], message: 'Task created successfully' });
  } catch (err) {
    next(err);
  }
};

// PUT /api/tasks/:id  — can update title, description, and/or status
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, status } = req.body;

    const exists = await pool.query('SELECT id FROM tasks WHERE id = $1', [id]);
    if (exists.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Task not found' });

    if (status && !VALID_STATUSES.includes(status))
      return res.status(400).json({ success: false, message: `Invalid status. Use: ${VALID_STATUSES.join(', ')}` });

    // Build dynamic update query from provided fields only
    const sets   = [];
    const params = [];
    let pIdx     = 1;

    if (title       !== undefined) { sets.push(`title = $${pIdx++}`);       params.push(title); }
    if (description !== undefined) { sets.push(`description = $${pIdx++}`); params.push(description); }
    if (status      !== undefined) { sets.push(`status = $${pIdx++}`);      params.push(status); }

    if (sets.length === 0)
      return res.status(400).json({ success: false, message: 'No fields provided to update' });

    params.push(id);
    const result = await pool.query(
      `UPDATE tasks SET ${sets.join(', ')} WHERE id = $${pIdx} RETURNING *`,
      params
    );

    res.json({ success: true, data: result.rows[0], message: 'Task updated successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllTasks, createTask, updateTask };
