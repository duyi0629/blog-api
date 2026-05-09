const Router = require('@koa/router');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { moderateContent } = require('../middleware/moderate');
const rateLimiter = require('../middleware/rateLimiter');
const { createCommentSchema } = require('../validators/commentValidator');
const {
  getComments,
  createComment,
  likeComment,
  deleteComment,
  getPendingComments,
  approveComment,
  rejectComment,
} = require('../controllers/commentController');

const router = new Router({ prefix: '/api/comments' });

/**
 * @swagger
 * /api/comments/{postId}:
 *   get:
 *     summary: Get all comments for a post
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: Post ID
 *     responses:
 *       200:
 *         description: List of comments
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 comments:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Comment'
 *                 total:
 *                   type: integer
 */
router.get('/:postId', getComments);

/**
 * @swagger
 * /api/comments/{postId}:
 *   post:
 *     summary: Create a new comment
 *     tags: [Comments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: Post ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [content]
 *             properties:
 *               content:
 *                 type: string
 *               parentId:
 *                 type: string
 *     responses:
 *       201:
 *         description: Comment created
 *       401:
 *         description: Unauthorized
 */
router.post(
  '/:postId',
  authenticate,
  validate(createCommentSchema),
  moderateContent,
  rateLimiter({ windowMs: 60 * 1000, maxRequests: 10 }),
  createComment
);

/**
 * @swagger
 * /api/comments/{id}/like:
 *   post:
 *     summary: Like or unlike a comment
 *     tags: [Comments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Comment ID
 *     responses:
 *       200:
 *         description: Like status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 liked:
 *                   type: boolean
 *                 likeCount:
 *                   type: integer
 *       401:
 *         description: Unauthorized
 */
router.post('/:id/like', authenticate, likeComment);

/**
 * @swagger
 * /api/comments/{id}:
 *   delete:
 *     summary: Delete a comment
 *     tags: [Comments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Comment ID
 *     responses:
 *       204:
 *         description: Comment deleted
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.delete('/:id', authenticate, deleteComment);

// Admin review routes
router.get('/pending', authenticate, authorize('admin'), getPendingComments);
router.put('/:id/approve', authenticate, authorize('admin'), approveComment);
router.put('/:id/reject', authenticate, authorize('admin'), rejectComment);

module.exports = router;
