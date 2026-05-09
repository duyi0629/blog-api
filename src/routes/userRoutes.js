const Router = require('@koa/router');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  list,
  getById,
  updateRole,
  updateStatus,
  remove,
} = require('../controllers/userController');
const { updateRoleSchema, updateStatusSchema } = require('../validators/userValidator');

const router = new Router({ prefix: '/api/users' });

// 所有路由都需要管理员权限
router.use(authenticate, authorize('admin'));

// 获取用户列表
router.get('/', list);

// 获取用户详情
router.get('/:id', getById);

// 修改用户角色
router.put('/:id/role', validate(updateRoleSchema), updateRole);

// 修改用户状态
router.put('/:id/status', validate(updateStatusSchema), updateStatus);

// 删除用户
router.delete('/:id', remove);

module.exports = router;
