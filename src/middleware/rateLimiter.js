/**
 * Rate limiting middleware for comments
 * Limits users to a certain number of comments per time window
 */

// Simple in-memory rate limiter
const rateLimitMap = new Map();

/**
 * Create rate limiter middleware
 * @param {Object} options - Rate limit options
 * @param {number} options.windowMs - Time window in milliseconds (default: 60000 = 1 minute)
 * @param {number} options.maxRequests - Maximum requests per window (default: 10)
 * @returns {Function} Koa middleware
 */
function rateLimiter(options = {}) {
  const {
    windowMs = 60 * 1000, // 1 minute
    maxRequests = 10,
  } = options;

  return async (ctx, next) => {
    // Get user ID from authenticated user
    const userId = ctx.state.user?.id;

    if (!userId) {
      // If not authenticated, skip rate limiting (should be handled by auth middleware)
      return next();
    }

    const now = Date.now();
    const userLimits = rateLimitMap.get(userId);

    // Clean up expired entries
    if (userLimits && now - userLimits.startTime > windowMs) {
      rateLimitMap.delete(userId);
    }

    // Check rate limit
    if (userLimits && userLimits.count >= maxRequests) {
      const retryAfter = Math.ceil((userLimits.startTime + windowMs - now) / 1000);

      ctx.set('X-RateLimit-Limit', maxRequests);
      ctx.set('X-RateLimit-Remaining', 0);
      ctx.set('X-RateLimit-Reset', Math.ceil((userLimits.startTime + windowMs) / 1000));
      ctx.set('Retry-After', retryAfter);

      ctx.status = 429;
      ctx.body = {
        error: 'Too many requests',
        message: `Rate limit exceeded. Please try again in ${retryAfter} seconds.`,
        retryAfter,
      };
      return;
    }

    // Update or create rate limit entry
    if (userLimits) {
      userLimits.count += 1;
    } else {
      rateLimitMap.set(userId, {
        count: 1,
        startTime: now,
      });
    }

    // Set rate limit headers
    const currentUserLimits = rateLimitMap.get(userId);
    ctx.set('X-RateLimit-Limit', maxRequests);
    ctx.set('X-RateLimit-Remaining', maxRequests - currentUserLimits.count);
    ctx.set('X-RateLimit-Reset', Math.ceil((currentUserLimits.startTime + windowMs) / 1000));

    return next();
  };
}

module.exports = rateLimiter;
