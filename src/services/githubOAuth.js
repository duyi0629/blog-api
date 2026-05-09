const axios = require('axios');

const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;
const GITHUB_CALLBACK_URL = process.env.GITHUB_CALLBACK_URL;

/**
 * Generate GitHub OAuth authorization URL
 * @param {string} state - Random state string for CSRF protection
 * @returns {string} GitHub authorization URL
 */
function getAuthUrl(state) {
  return `https://github.com/login/oauth/authorize?client_id=${GITHUB_CLIENT_ID}&redirect_uri=${GITHUB_CALLBACK_URL}&state=${state}&scope=user:email`;
}

/**
 * Exchange authorization code for access token
 * @param {string} code - GitHub authorization code
 * @returns {Promise<string>} Access token
 */
async function exchangeCodeForToken(code) {
  try {
    const response = await axios.post(
      'https://github.com/login/oauth/access_token',
      {
        client_id: GITHUB_CLIENT_ID,
        client_secret: GITHUB_CLIENT_SECRET,
        code: code,
        redirect_uri: GITHUB_CALLBACK_URL,
      },
      {
        headers: {
          Accept: 'application/json',
        },
      }
    );

    if (!response.data.access_token) {
      throw new Error('Failed to get access token from GitHub');
    }

    return response.data.access_token;
  } catch (error) {
    throw new Error(`GitHub token exchange failed: ${error.message}`);
  }
}

/**
 * Get GitHub user information
 * @param {string} accessToken - GitHub access token
 * @returns {Promise<Object>} GitHub user data
 */
async function getGitHubUser(accessToken) {
  try {
    // Get user profile
    const userResponse = await axios.get('https://api.github.com/user', {
      headers: {
        Authorization: `token ${accessToken}`,
        Accept: 'application/vnd.github.v3+json',
      },
    });

    const userData = userResponse.data;

    // Get user emails (primary email might be private)
    let email = userData.email;
    if (!email) {
      const emailsResponse = await axios.get('https://api.github.com/user/emails', {
        headers: {
          Authorization: `token ${accessToken}`,
          Accept: 'application/vnd.github.v3+json',
        },
      });

      // Find primary email
      const primaryEmail = emailsResponse.data.find(e => e.primary);
      if (primaryEmail) {
        email = primaryEmail.email;
      } else {
        email = `${userData.login}@users.noreply.github.com`;
      }
    }

    return {
      githubId: String(userData.id),
      githubUsername: userData.login,
      githubAvatar: userData.avatar_url,
      githubProfileUrl: userData.html_url,
      email: email,
      username: userData.login,
    };
  } catch (error) {
    throw new Error(`Failed to get GitHub user info: ${error.message}`);
  }
}

module.exports = {
  getAuthUrl,
  exchangeCodeForToken,
  getGitHubUser,
};
