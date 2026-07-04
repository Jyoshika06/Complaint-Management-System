const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const { submitFeedback, getFeedback, getFeedbackByComplaint } = require('../controllers/feedbackController');

router.use(protect);

router.post(
  '/',
  authorize('USER'),
  [
    body('complaintId').notEmpty().withMessage('complaintId is required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5')
  ],
  validate,
  submitFeedback
);

router.get('/', getFeedback);
router.get('/complaint/:complaintId', getFeedbackByComplaint);

module.exports = router;
