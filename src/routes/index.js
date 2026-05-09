const authRoutes = require('./authRoutes');
const postRoutes = require('./postRoutes');
const tagRoutes = require('./tagRoutes');
const userRoutes = require('./userRoutes');
const commentRoutes = require('./commentRoutes');
const analyticsRoutes = require('./analyticsRoutes');
const settingsRoutes = require('./settingsRoutes');
const uploadRoutes = require('./uploadRoutes');
const galleryRoutes = require('./galleryRoutes');
const adminCarouselRoutes = require('./adminCarouselRoutes');

module.exports = (app) => {
  app.use(authRoutes.routes()).use(authRoutes.allowedMethods());
  app.use(postRoutes.routes()).use(postRoutes.allowedMethods());
  app.use(tagRoutes.routes()).use(tagRoutes.allowedMethods());
  app.use(userRoutes.routes()).use(userRoutes.allowedMethods());
  app.use(commentRoutes.routes()).use(commentRoutes.allowedMethods());
  app.use(analyticsRoutes.routes()).use(analyticsRoutes.allowedMethods());
  app.use(settingsRoutes.routes()).use(settingsRoutes.allowedMethods());
  app.use(uploadRoutes.routes()).use(uploadRoutes.allowedMethods());
  app.use(galleryRoutes.routes()).use(galleryRoutes.allowedMethods());
  app.use(adminCarouselRoutes.routes()).use(adminCarouselRoutes.allowedMethods());
};
