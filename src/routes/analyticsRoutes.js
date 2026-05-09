const Router = require('@koa/router');
const router = new Router({ prefix: '/api/analytics' });
const analyticsController = require('../controllers/analyticsController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/trend', authenticate, authorize('admin'), analyticsController.getTrend);
router.get('/top-posts', authenticate, authorize('admin'), analyticsController.getTopPosts);

module.exports = router;
