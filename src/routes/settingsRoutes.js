const Router = require('@koa/router');
const router = new Router({ prefix: '/api/settings' });
const settingsController = require('../controllers/settingsController');
const validate = require('../middleware/validate');
const settingsValidator = require('../validators/settingsValidator');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', settingsController.getSettings);
router.put('/', authenticate, authorize('admin'), validate(settingsValidator), settingsController.updateSettings);

module.exports = router;
