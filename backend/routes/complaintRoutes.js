const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  assignComplaint,
  updateStatus,
  getAgentsList
} = require('../controllers/complaintController');
const { getMessages, sendMessage } = require('../controllers/messageController');

router.use(protect); // all complaint routes require login

router.get('/meta/agents', authorize('ADMIN'), getAgentsList);

router.post(
  '/',
  authorize('USER'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('category')
      .isIn(['Billing', 'Technical', 'Service Quality', 'Product Defect', 'Delivery', 'Staff Behaviour', 'Other'])
      .withMessage('Invalid category')
  ],
  validate,
  createComplaint
);

router.get('/', getComplaints);
router.get('/:id', getComplaintById);
router.put('/:id', authorize('USER'), updateComplaint);
router.delete('/:id', deleteComplaint);

router.put(
  '/:id/assign',
  authorize('ADMIN'),
  [body('agentId').notEmpty().withMessage('agentId is required')],
  validate,
  assignComplaint
);

router.put(
  '/:id/status',
  authorize('AGENT', 'ADMIN'),
  [body('status').notEmpty().withMessage('status is required')],
  validate,
  updateStatus
);

// Chat thread per complaint
router.get('/:id/messages', getMessages);
router.post(
  '/:id/messages',
  [body('text').trim().notEmpty().withMessage('Message text is required')],
  validate,
  sendMessage
);

module.exports = router;
