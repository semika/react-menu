import { initializeApp } from 'firebase/app';
import { getMessaging } from 'firebase/messaging';
import { getAnalytics } from 'firebase/analytics';
import { FIREBASE_CONFIG } from '../config';

const app = initializeApp(FIREBASE_CONFIG);

export const analytics = getAnalytics(app);
export const messaging = getMessaging(app);
