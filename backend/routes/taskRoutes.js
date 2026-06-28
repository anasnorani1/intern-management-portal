const express = require('express');
const { body, param } = require('express-validator');
const router  = express.Router();
const ctrl    = require('../controllers/taskController');

const taskCreateRules = [
  body('intern_id').isInt({ min: 1 }).withMessage('Valid intern ID is required'),
  body('title').trim().notEmpty().withMessage('Task title is required')
    .isLength({ min: 3 }).withMessage('Title must be at least 3 characters'),
];

router.get('/',    ctrl.getAllTasks);
router.post('/',   taskCreateRules, ctrl.createTask);
router.put('/:id', param('id').isInt({ min: 1 }), ctrl.updateTask);

module.exports = router;
