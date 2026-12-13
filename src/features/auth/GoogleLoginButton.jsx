import Button from '@mui/material/Button';
import { GOOGLE_CLIENT_ID, OAUTH_REDIRECT_BASE_URL } from '../../config';

const googleAuthUrl =
  'https://accounts.google.com/o/oauth2/v2/auth?' +
  new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: `${OAUTH_REDIRECT_BASE_URL}/auth/google-authoriz-callback`,
    response_type: 'code',
    scope: 'openid email profile',
    response_mode: 'form_post',
  });

const GoogleLoginButton = () => (
  <div>
    <Button variant="outlined" href={googleAuthUrl}>
      Login With Google
    </Button>
  </div>
);

export default GoogleLoginButton;
