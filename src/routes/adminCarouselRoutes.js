const Router = require('@koa/router');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { createCarouselItemSchema, updateCarouselItemSchema } = require('../validators/galleryValidator');
const { list, getById, create, update, remove } = require('../controllers/galleryController');

const router = new Router({ prefix: '/api/admin/carousel-items' });

// All routes require authentication and admin authorization
router.use(authenticate);
router.use(authorize('admin'));

/**
 * @swagger
 * /api/admin/carousel-items:
 *   get:
 *     summary: Get all carousel items (admin only)
 *     tags: [Admin Carousel]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all carousel items including disabled ones
 */
router.get('/', list);

/**
 * @swagger
 * /api/admin/carousel-items/{id}:
 *   get:
 *     summary: Get single carousel item by ID (admin only)
 *     tags: [Admin Carousel]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Carousel item ID
 *     responses:
 *       200:
 *         description: Carousel item details
 *       404:
 *         description: Carousel item not found
 */
router.get('/:id', getById);

/**
 * @swagger
 * /api/admin/carousel-items:
 *   post:
 *     summary: Create new carousel item (admin only)
 *     tags: [Admin Carousel]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - imageUrl
 *               - title
 *               - actionType
 *               - actionValue
 *             properties:
 *               imageUrl:
 *                 type: string
 *                 format: uri
 *               title:
 *                 type: string
 *                 maxLength: 200
 *               excerpt:
 *                 type: string
 *                 maxLength: 500
 *               actionType:
 *                 type: string
 *                 enum: [post, url, search, map]
 *               actionValue:
 *                 type: string
 *               sortOrder:
 *                 type: integer
 *                 default: 0
 *               aspectRatio:
 *                 type: string
 *                 enum: ['1:1', '4:3', '3:4', '16:9', '9:16', 'auto']
 *                 default: 'auto'
 *               isEnabled:
 *                 type: boolean
 *                 default: true
 *     responses:
 *       201:
 *         description: Carousel item created successfully
 */
router.post('/', validate(createCarouselItemSchema), create);

/**
 * @swagger
 * /api/admin/carousel-items/{id}:
 *   put:
 *     summary: Update carousel item (admin only)
 *     tags: [Admin Carousel]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Carousel item ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               imageUrl:
 *                 type: string
 *                 format: uri
 *               title:
 *                 type: string
 *                 maxLength: 200
 *               excerpt:
 *                 type: string
 *                 maxLength: 500
 *               actionType:
 *                 type: string
 *                 enum: [post, url, search, map]
 *               actionValue:
 *                 type: string
 *               sortOrder:
 *                 type: integer
 *               aspectRatio:
 *                 type: string
 *                 enum: ['1:1', '4:3', '3:4', '16:9', '9:16', 'auto']
 *               isEnabled:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Carousel item updated successfully
 *       404:
 *         description: Carousel item not found
 */
router.put('/:id', validate(updateCarouselItemSchema), update);

/**
 * @swagger
 * /api/admin/carousel-items/{id}:
 *   delete:
 *     summary: Delete carousel item (admin only)
 *     tags: [Admin Carousel]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Carousel item ID
 *     responses:
 *       204:
 *         description: Carousel item deleted successfully
 *       404:
 *         description: Carousel item not found
 */
router.delete('/:id', remove);

module.exports = router;
