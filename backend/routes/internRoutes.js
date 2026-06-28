const express   = require('express');
const { body, param } = require('express-validator');
const router    = express.Router();
const ctrl      = require('../controllers/internController');

const internRules = [
  body('name')
    .trim().notEmpty().withMessage('Name is required')
    .isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email')
    .trim().isEmail().withMessage('Valid email address is required')
    .normalizeEmail(),
  body('department')
    .trim().notEmpty().withMessage('Department is required'),
  body('joining_date')
    .notEmpty().withMessage('Joining date is required')
    .isDate().withMessage('Joining date must be a valid date (YYYY-MM-DD)'),
];

router.get('/',     ctrl.getAllInterns);
router.get('/:id',  param('id').isInt({ min: 1 }), ctrl.getInternById);
router.post('/',    internRules, ctrl.createIntern);
router.put('/:id',  internRules, ctrl.updateIntern);
router.delete('/:id', param('id').isInt({ min: 1 }), ctrl.deleteIntern);

module.exports = router;
