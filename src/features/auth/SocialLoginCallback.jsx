import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { registerSocialUser } from './authApi';

/**
 * Landing page after the backend has handled the Google/Apple OAuth callback.
 * The backend redirects here with the user's details as query params,
 * and we register the user.
 */
const SocialLoginCallback = ({ provider }) => {
  const [searchParams] = useSearchParams();

  const userSub = searchParams.get('sub');
  const firstName = searchParams.get('firstName');
  const lastName = searchParams.get('lastName');
  const email = searchParams.get('email');

  useEffect(() => {
    const userData = { userSub, firstName, lastName, email };
    console.log(`${provider} login callback:`, userData);

    registerSocialUser(userData, provider)
      .then((data) => console.log('User registration successful:', data))
      .catch((error) => console.error('Error registering user', error));
  }, [provider, userSub, firstName, lastName, email]);

  return null;
};

export default SocialLoginCallback;
