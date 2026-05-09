const Router = require('@koa/router');
const router = new Router({ prefix: '/api/upload' });
const upload = require('../middleware/upload');
const uploadComment = require('../middleware/uploadComment');
const { authenticate, authorize } = require('../middleware/auth');

const uploadLogo = async (ctx) => {
  try {
    if (!ctx.req.file) {
      ctx.throw(400, 'No file uploaded');
    }

    const fileUrl = `/uploads/logos/${ctx.req.file.filename}`;
    
    ctx.body = {
      url: fileUrl,
      filename: ctx.req.file.filename,
    };
  } catch (err) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      ctx.throw(400, 'File size too large (max 5MB)');
    }
    ctx.throw(500, 'Failed to upload file');
  }
};

const uploadCommentImage = async (ctx) => {
  try {
    if (!ctx.req.file) {
      ctx.throw(400, 'No file uploaded');
    }

    const fileUrl = `/uploads/comments/${ctx.req.file.filename}`;
    
    ctx.body = {
      url: fileUrl,
      filename: ctx.req.file.filename,
    };
  } catch (err) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      ctx.throw(400, 'File size too large (max 5MB)');
    }
    ctx.throw(500, 'Failed to upload file');
  }
};

// Comment image upload (any authenticated user)
router.post('/', authenticate, uploadComment.single('image'), uploadCommentImage);

// Logo upload (admin only)
router.post('/logo', authenticate, authorize('admin'), upload.single('logo'), uploadLogo);

module.exports = router;
