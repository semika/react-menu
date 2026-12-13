import { Fragment } from 'react';
import { Link } from 'react-router-dom';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/google-login', label: 'Google Login' },
  { to: '/apple-login', label: 'Apple Login' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
  { to: '/webauthn-user-registration-home', label: 'WebAuthn Registration' },
  { to: '/challenge-config', label: 'Challenge Config' },
  { to: '/shippo-oauth-redirect', label: 'Shippo OAuth Redirect' },
];

const NavBar = () => (
  <nav>
    {NAV_LINKS.map(({ to, label }, index) => (
      <Fragment key={to}>
        {index > 0 && ' | '}
        <Link to={to}>{label}</Link>
      </Fragment>
    ))}
  </nav>
);

export default NavBar;
