const router = require('express').Router();
const auth = require('../controllers/authController');
const rules = require('../validators/authValidators');
const validate = require('../middleware/validate');
const protect = require('../middleware/authMiddleware');
const limit = require('../middleware/rateLimit');

router.post('/register', limit(), validate(rules.register), auth.register);
router.post('/login', limit(), validate(rules.login), auth.login);
router.post('/admin/login', limit(), validate(rules.login), auth.adminLogin);
router.get('/me', protect, auth.me);

module.exports = router;
