import { Routes, Route } from 'react-router-dom';

import HomePage from '../pages/HomePage';
import AboutPage from '../pages/AboutPage';
import ContactPage from '../pages/ContactPage';
import GoogleLoginButton from '../features/auth/GoogleLoginButton';
import AppleLoginButton from '../features/auth/AppleLoginButton';
import SocialLoginCallback from '../features/auth/SocialLoginCallback';
import WebauthnRegistrationHome from '../features/webauthn/WebauthnRegistrationHome';
import ChallengeConfigForm from '../features/challenges/ChallengeConfigForm';
import challengeTemplates from '../features/challenges/templates';
import ShippoOAuthRedirectCallback from '../features/shippo/ShippoOAuthRedirectCallback';

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/about" element={<AboutPage />} />
    <Route path="/contact" element={<ContactPage />} />

    <Route path="/google-login" element={<GoogleLoginButton />} />
    <Route path="/apple-login" element={<AppleLoginButton />} />
    <Route path="/google-callback" element={<SocialLoginCallback provider="google" />} />
    <Route path="/apple-callback" element={<SocialLoginCallback provider="apple" />} />

    <Route path="/webauthn-user-registration-home" element={<WebauthnRegistrationHome />} />
    <Route path="/challenge-config" element={<ChallengeConfigForm templates={challengeTemplates} />} />
    <Route path="/shippo-oauth-redirect" element={<ShippoOAuthRedirectCallback />} />
  </Routes>
);

export default AppRoutes;
