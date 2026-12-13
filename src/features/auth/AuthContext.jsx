import { createContext, useContext, useMemo } from 'react';
import { DEV_MERCHANT_ID, DEV_USER_ID } from '../../config';
import { isUuid } from '../../lib/uuid';

/**
 * Who is using the app: { userId, merchantId }.
 * merchantId is the tenant id (UUID).
 *
 * For now this is a fixed placeholder identity from config. When login is
 * added, AuthProvider will get these values from the login response/token
 * instead; components using useCurrentUser() won't need to change.
 */
const AuthContext = createContext(null);

const DEV_USER = { userId: DEV_USER_ID, merchantId: DEV_MERCHANT_ID };

export function AuthProvider({ user = DEV_USER, children }) {
  if (!isUuid(user.merchantId)) {
    throw new Error(`merchantId must be a UUID, got "${user.merchantId}"`);
  }

  const value = useMemo(
    () => ({ userId: user.userId, merchantId: user.merchantId }),
    [user.userId, user.merchantId]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Returns { userId, merchantId } for the current user. */
export function useCurrentUser() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useCurrentUser must be used inside <AuthProvider>');
  }
  return context;
}
