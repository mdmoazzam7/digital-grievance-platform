const router = require('express').Router();
const users = require('../controllers/userController');
const rules = require('../validators/authValidators');
const validate = require('../middleware/validate');
const protect = require('../middleware/authMiddleware');
const limit = require('../middleware/rateLimit');

router.put('/change-password', protect, limit(), validate(rules.changePassword), users.changePassword);

const profileRules = require('../validators/userValidators');

router.get('/profile', protect, users.getProfile);
router.put('/profile', protect, validate(profileRules.updateProfile), users.updateProfile);

module.exports = router;
