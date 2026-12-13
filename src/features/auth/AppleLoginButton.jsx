import Button from '@mui/material/Button';
import { APPLE_CLIENT_ID, OAUTH_REDIRECT_BASE_URL } from '../../config';

const appleAuthUrl =
  'https://appleid.apple.com/auth/authorize?' +
  new URLSearchParams({
    response_type: 'code',
    client_id: APPLE_CLIENT_ID,
    redirect_uri: `${OAUTH_REDIRECT_BASE_URL}/auth/apple-authoriz-callback`,
    scope: 'name email',
    response_mode: 'form_post',
  });

const AppleLoginButton = () => (
  <div>
    <Button variant="outlined" href={appleAuthUrl}>
      Login With Apple
    </Button>
  </div>
);

export default AppleLoginButton;
