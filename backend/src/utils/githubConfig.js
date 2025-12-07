import axios from 'axios';

export const githubOAuthConfig = {
  clientId: process.env.GITHUB_CLIENT_ID,
  clientSecret: process.env.GITHUB_CLIENT_SECRET,
  redirectUri: process.env.GITHUB_REDIRECT_URI,
};

export const getGitHubUser = async (code) => {
  try {
    // Exchange code for access token using Axios
    const tokenResponse = await axios.post(
      'https://github.com/login/oauth/access_token',
      {
        client_id: githubOAuthConfig.clientId,
        client_secret: githubOAuthConfig.clientSecret,
        code: code,
        redirect_uri: githubOAuthConfig.redirectUri,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      }
    );

    const accessToken = tokenResponse.data.access_token;

    if (!accessToken) {
      throw new Error('Failed to get access token');
    }

    // Get user info from GitHub using Axios
    const userResponse = await axios.get('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const userData = userResponse.data;

    // Get user email (if public email is not available, make another request)
    let email = userData.email;
    if (!email) {
      const emailResponse = await axios.get('https://api.github.com/user/emails', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      
      const emails = emailResponse.data;
      const primaryEmail = emails.find(email => email.primary && email.verified);
      email = primaryEmail ? primaryEmail.email : emails[0]?.email;
    }

    return {
      id: userData.id,
      email: email,
      name: userData.name || userData.login,
      avatar: userData.avatar_url,
      login: userData.login,
    };
  } catch (error) {
    console.error('GitHub OAuth error:', error.response?.data || error.message);
    throw new Error(`GitHub OAuth error: ${error.response?.data?.message || error.message}`);
  }
};