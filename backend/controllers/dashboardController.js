const pool = require('../config/db');

// GET /api/dashboard/stats
const getDashboardStats = async (req, res, next) => {
  try {
    // Run all queries in parallel for speed
    const [internCount, tasksByStatus, deptStats] = await Promise.all([
      pool.query('SELECT COUNT(*) AS total FROM interns'),
      pool.query('SELECT status, COUNT(*) AS count FROM tasks GROUP BY status'),
      pool.query(
        'SELECT department AS name, COUNT(*) AS value FROM interns GROUP BY department ORDER BY value DESC'
      ),
    ]);

    // Build task status map
    const taskMap = { pending: 0, in_progress: 0, completed: 0 };
    tasksByStatus.rows.forEach(r => {
      taskMap[r.status] = parseInt(r.count, 10);
    });
    const totalTasks = taskMap.pending + taskMap.in_progress + taskMap.completed;

    res.json({
      success: true,
      data: {
        totalInterns:     parseInt(internCount.rows[0].total, 10),
        totalTasks,
        completedTasks:   taskMap.completed,
        pendingTasks:     taskMap.pending,
        inProgressTasks:  taskMap.in_progress,
        departmentStats:  deptStats.rows.map(r => ({ name: r.name, value: parseInt(r.value, 10) })),
        taskStatusStats: [
          { name: 'Completed',   value: taskMap.completed },
          { name: 'In Progress', value: taskMap.in_progress },
          { name: 'Pending',     value: taskMap.pending },
        ],
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboardStats };
