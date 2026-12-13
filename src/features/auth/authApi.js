import apiClient from '../../lib/apiClient';

/**
 * Registers a user on the backend after a social login.
 * @param {object} userData   { userSub, firstName, lastName, email }
 * @param {string} provider   'google' | 'apple'
 */
export async function registerSocialUser(userData, provider) {
  const response = await apiClient.post('/auth/register-user', {
    // Backend expects the user data as a JSON string in `code`
    // and the (misspelled) `socialLoginProvier` field.
    code: JSON.stringify(userData),
    socialLoginProvier: provider,
  });
  return response.data;
}
