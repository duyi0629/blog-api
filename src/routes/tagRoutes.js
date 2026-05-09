const Router = require('@koa/router');
const { getAllTags, getPostsByTag } = require('../controllers/tagController');

const router = new Router({ prefix: '/api/tags' });

/**
 * @swagger
 * /api/tags:
 *   get:
 *     summary: Get all tags with post count
 *     tags: [Tags]
 *     responses:
 *       200:
 *         description: List of tags with post counts
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       count:
 *                         type: integer
 */
router.get('/', getAllTags);

/**
 * @swagger
 * /api/tags/{tag}/posts:
 *   get:
 *     summary: Get posts by tag
 *     tags: [Tags]
 *     parameters:
 *       - in: path
 *         name: tag
 *         required: true
 *         schema:
 *           type: string
 *         description: Tag name
 *     responses:
 *       200:
 *         description: List of posts with the specified tag
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Post'
 */
router.get('/:tag/posts', getPostsByTag);

module.exports = router;
