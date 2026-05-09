require('dotenv').config();

const Koa = require('koa');
const cors = require('@koa/cors');
const serve = require('koa-static');
const path = require('path');
const { koaBody } = require('koa-body');
const { koaSwagger } = require('koa2-swagger-ui');
const connectDB = require('./config/database');
const errorHandler = require('./middleware/errorHandler');
const registerRoutes = require('./routes');
const swaggerSpec = require('./config/swagger');

const app = new Koa();

// Global error handler (outermost middleware)
app.use(errorHandler);

// CORS
app.use(cors({
  origin: (ctx) => {
    const allowed = process.env.ALLOWED_ORIGINS || '*';
    if (allowed === '*') return '*';
    const origins = allowed.split(',').map(s => s.trim());
    const requestOrigin = ctx.get('Origin');
    return origins.includes(requestOrigin) ? requestOrigin : false;
  },
  credentials: true,
}));

// Serve static files from uploads directory
app.use(serve(path.join(__dirname, '..', 'uploads')));

// Body parser
app.use(koaBody());

// Swagger UI
const swaggerRoute = process.env.SWAGGER_ROUTE || '/api-docs';
app.use(koaSwagger({
  routePrefix: swaggerRoute,
  swaggerOptions: {
    spec: swaggerSpec,
    persistAuthorization: true,
  },
}));

// Routes
registerRoutes(app);

// Start server
const PORT = process.env.PORT || 3000;

const start = async () => {
  await connectDB();
  app.listen(PORT, async () => {
    const baseUrl = `http://localhost:${PORT}`;
    const docsUrl = `${baseUrl}${swaggerRoute}`;
    console.log(`Server running on ${baseUrl}`);
    console.log(`API Documentation available at ${docsUrl}`);
    
    // Auto-open browser with API documentation
    if (process.env.OPEN_BROWSER !== 'false') {
      try {
        const openBrowser = (await import('open')).default;
        console.log('Opening API documentation in browser...');
        await openBrowser(docsUrl);
      } catch (err) {
        console.error('Failed to open browser:', err.message);
      }
    }
  });
};

start();

module.exports = app;
