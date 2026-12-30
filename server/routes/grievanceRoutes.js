const router = require('express').Router();
const grievances = require('../controllers/grievanceController');
const rules = require('../validators/grievanceValidators');
const validate = require('../middleware/validate');
const protect = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');

router.use(protect, authorize('user'));
router.post('/', validate(rules.create), grievances.create);
router.get('/my', validate(rules.list), grievances.listMine); // must stay above /:id
router.get('/:id', grievances.getOne);

router.post('/:id/feedback', validate(rules.feedback), require('../controllers/feedbackController').submit);

module.exports = router;
