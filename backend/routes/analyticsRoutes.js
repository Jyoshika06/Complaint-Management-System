const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getOverview, getAgentPerformance } = require('../controllers/analyticsController');

router.use(protect, authorize('ADMIN'));

router.get('/overview', getOverview);
router.get('/agent-performance', getAgentPerformance);

module.exports = router;
