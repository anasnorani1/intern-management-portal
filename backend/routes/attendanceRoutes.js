const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/attendanceController');

// GET /api/attendance/summary  must come before /:id style routes
router.get('/summary', ctrl.getAttendanceSummary);
router.get('/',        ctrl.getAttendance);
router.post('/',       ctrl.markAttendance);

module.exports = router;
