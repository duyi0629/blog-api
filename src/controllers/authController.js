const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const githubOAuth = require('../services/githubOAuth');

const register = async (ctx) => {
  const { username, email, password } = ctx.request.body;

  const existing = await User.findOne({ $or: [{ email }, { username }] });
  if (existing) {
    ctx.throw(409, existing.email === email ? 'Email already registered' : 'Username already taken');
  }

  const user = await User.create({ username, email, password });

  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  ctx.status = 201;
  ctx.body = {
    token,
    user: { id: user._id, username: user.username, email: user.email, role: user.role },
  };
};

const login = async (ctx) => {
  const { email, password } = ctx.request.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    ctx.throw(401, 'Invalid email or password');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    ctx.throw(401, 'Invalid email or password');
  }

  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  ctx.body = {
    token,
    user: { id: user._id, username: user.username, email: user.email, role: user.role },
  };
};

/**
 * Initiate GitHub OAuth login
 * Returns the GitHub authorization URL to the frontend
 */
const githubLogin = async (ctx) => {
  try {
    // Generate random state for CSRF protection
    const state = crypto.randomBytes(16).toString('hex');

    // Store state in a short-lived way (using cookie for simplicity)
    ctx.cookies.set('github_oauth_state', state, {
      httpOnly: true,
      maxAge: 10 * 60 * 1000, // 10 minutes
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });

    const authUrl = githubOAuth.getAuthUrl(state);

    ctx.body = { url: authUrl };
  } catch (error) {
    ctx.throw(500, `Failed to initiate GitHub login: ${error.message}`);
  }
};

/**
 * Handle GitHub OAuth callback
 * Exchanges code for token, finds/creates user, generates JWT, redirects to frontend
 */
const githubCallback = async (ctx) => {
  const { code, state } = ctx.query;

  if (!code) {
    ctx.throw(400, 'Missing authorization code');
  }

  // Verify state for CSRF protection
  const storedState = ctx.cookies.get('github_oauth_state');
  if (!storedState || state !== storedState) {
    ctx.throw(401, 'Invalid state parameter. Possible CSRF attack.');
  }

  try {
    // Exchange code for access token
    const accessToken = await githubOAuth.exchangeCodeForToken(code);

    // Get GitHub user information
    const githubUser = await githubOAuth.getGitHubUser(accessToken);

    // Find or create user
    let user = await User.findOne({ githubId: githubUser.githubId });

    if (!user) {
      // Check if email already exists (for users who registered with email first)
      const existingEmail = await User.findOne({ email: githubUser.email });

      if (existingEmail) {
        // Link GitHub account to existing user
        user = existingEmail;
        user.githubId = githubUser.githubId;
        user.githubUsername = githubUser.githubUsername;
        user.githubAvatar = githubUser.githubAvatar;
        user.githubProfileUrl = githubUser.githubProfileUrl;
        user.authProvider = 'github';
        await user.save();
      } else {
        // Create new user
        user = await User.create({
          username: githubUser.username,
          email: githubUser.email,
          githubId: githubUser.githubId,
          githubUsername: githubUser.githubUsername,
          githubAvatar: githubUser.githubAvatar,
          githubProfileUrl: githubUser.githubProfileUrl,
          authProvider: 'github',
          password: undefined, // No password for GitHub users
        });
      }
    } else {
      // Update existing GitHub user info (avatar might have changed)
      user.githubUsername = githubUser.githubUsername;
      user.githubAvatar = githubUser.githubAvatar;
      user.githubProfileUrl = githubUser.githubProfileUrl;
      await user.save();
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // Prepare user data
    const userData = {
      id: user._id,
      username: user.username,
      email: user.email,
      githubId: user.githubId,
      githubUsername: user.githubUsername,
      githubAvatar: user.githubAvatar,
      githubProfileUrl: user.githubProfileUrl,
      role: user.role,
    };

    // Redirect to frontend with token in hash fragment
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5174';
    const redirectUrl = `${frontendUrl}/auth/callback#token=${token}&user=${encodeURIComponent(JSON.stringify(userData))}`;

    ctx.redirect(redirectUrl);
  } catch (error) {
    ctx.throw(500, `GitHub OAuth callback failed: ${error.message}`);
  }
};

module.exports = { register, login, githubLogin, githubCallback };
