const router = require('express').Router();
const departments = require('../controllers/departmentController');
const rules = require('../validators/departmentValidators');
const validate = require('../middleware/validate');
const protect = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');

router.use(protect, authorize('admin'));
router.route('/')
  .post(validate(rules.create), departments.create)
  .get(validate(rules.list), departments.list);
router.get('/workload', departments.workload); // must stay above /:id
router.route('/:id')
  .get(validate(rules.byId), departments.getOne)
  .put(validate(rules.update), departments.update)
  .delete(validate(rules.byId), departments.remove);
router.post('/:id/officers', validate(rules.addOfficer), departments.addOfficer);
router.patch('/:id/officers/:officerId', validate(rules.updateOfficer), departments.updateOfficer);

module.exports = router;
