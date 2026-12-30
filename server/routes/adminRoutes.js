const router = require('express').Router();
const admin = require('../controllers/adminController');
const rules = require('../validators/adminValidators');
const validate = require('../middleware/validate');
const protect = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');

router.use(protect, authorize('admin'));
router.get('/dashboard', admin.dashboard);
router.get('/analytics', validate(rules.analytics), admin.analytics);
router.get('/grievances', validate(rules.list), admin.list);
router.get('/grievances/:id', admin.getOne);
router.patch('/grievances/:id/status', validate(rules.status), admin.updateStatus);
router.patch('/grievances/:id/assign', validate(rules.assign), admin.assign);
router.patch('/grievances/:id/escalate', validate(rules.escalate), admin.escalate);
router.get('/escalations', validate(rules.escalatedList), admin.listEscalated);
router.post('/escalations/run', admin.runEscalations);
router.patch('/grievances/:id/priority', validate(rules.priority), admin.updatePriority);

router.post('/grievances/:id/resolution-notes', validate(rules.note), admin.addResolutionNote);
router.get('/feedback', validate(rules.feedbackList), require('../controllers/feedbackController').list);

module.exports = router;
