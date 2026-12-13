// Central place for environment-specific settings.
// Values come from a `.env` file in the project root (see `.env.example`).
// Create React App only exposes variables prefixed with REACT_APP_.

const env = process.env;

export const API_BASE_URL = env.REACT_APP_API_BASE_URL || 'http://localhost:8080';

// Public URL the OAuth providers redirect back to (e.g. an ngrok tunnel to the backend).
export const OAUTH_REDIRECT_BASE_URL =
  env.REACT_APP_OAUTH_REDIRECT_BASE_URL || 'https://supersacred-nonpersonally-danna.ngrok-free.dev';

export const GOOGLE_CLIENT_ID =
  env.REACT_APP_GOOGLE_CLIENT_ID ||
  '304677613464-1a3fdbp3kpg9afuu8jdv13860i4gk2f9.apps.googleusercontent.com';

export const APPLE_CLIENT_ID = env.REACT_APP_APPLE_CLIENT_ID || 'mosaic.green.apple.login';

export const CHALLENGE_ID =
  env.REACT_APP_CHALLENGE_ID || '45c54b14-15a2-4598-a450-3478147e36f5';

// Placeholder identity until login exists. Read only by AuthProvider
// (features/auth/AuthContext.jsx); everything else uses useCurrentUser().
// merchant_id is the tenant id and must be a UUID.
export const DEV_USER_ID = env.REACT_APP_DEV_USER_ID || 'semika';
export const DEV_MERCHANT_ID = env.REACT_APP_DEV_MERCHANT_ID || '67b29c30-d8fc-4431-bced-97a13f152018';

export const FIREBASE_CONFIG = {
  apiKey: env.REACT_APP_FIREBASE_API_KEY,
  authDomain: env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.REACT_APP_FIREBASE_APP_ID,
  measurementId: env.REACT_APP_FIREBASE_MEASUREMENT_ID,
};

export const FIREBASE_VAPID_KEY = env.REACT_APP_FIREBASE_VAPID_KEY;
