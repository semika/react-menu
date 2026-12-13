import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { registerSocialUser } from '../auth/authApi';

// TODO: work in progress. This was copied from the Google callback and still
// registers the user as a "google" login. Replace with the real Shippo flow.
const ShippoOAuthRedirectCallback = () => {
  const [searchParams] = useSearchParams();

  const userSub = searchParams.get('sub');
  const firstName = searchParams.get('firstName');
  const lastName = searchParams.get('lastName');
  const email = searchParams.get('email');

  useEffect(() => {
    const userData = { userSub, firstName, lastName, email };
    console.log('Shippo OAuth redirect:', userData);

    registerSocialUser(userData, 'google')
      .then((data) => console.log('User registration successful:', data))
      .catch((error) => console.error('Error registering user', error));
  }, [userSub, firstName, lastName, email]);

  return null;
};

export default ShippoOAuthRedirectCallback;
