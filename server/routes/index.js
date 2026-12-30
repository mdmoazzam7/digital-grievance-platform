const router = require('express').Router();
const { sendSuccess } = require('../utils/apiResponse');

router.get('/health', (req, res) =>
  sendSuccess(res, { message: 'API is running', data: { uptime: process.uptime() } })
);

router.use('/auth', require('./authRoutes'));
router.use('/users', require('./userRoutes'));

router.use('/grievances', require('./grievanceRoutes'));

router.use('/admin', require('./adminRoutes'));

router.use('/departments', require('./departmentRoutes'));

module.exports = router;
