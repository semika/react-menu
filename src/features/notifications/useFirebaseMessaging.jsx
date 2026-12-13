import { useEffect } from 'react';
import { getToken, onMessage } from 'firebase/messaging';
import { logEvent } from 'firebase/analytics';
import { toast } from 'react-toastify';
import { messaging, analytics } from '../../lib/firebase';
import { FIREBASE_VAPID_KEY } from '../../config';
import NotificationMessage from './NotificationMessage';

async function requestPermission() {
  const permission = await Notification.requestPermission();

  if (permission === 'granted') {
    const token = await getToken(messaging, { vapidKey: FIREBASE_VAPID_KEY });
    // TODO: send token to the backend
    console.log('FCM token generated:', token);
    logEvent(analytics, 'Subscribe for Notification');
  } else if (permission === 'denied') {
    alert('You denied for the notification');
  }
}

/**
 * Asks for notification permission once and shows a toast for each
 * foreground push message. Called when:
 * - a message is received while the app has focus
 * - the user clicks a notification created by the service worker's
 *   `onBackgroundMessage` handler.
 */
export default function useFirebaseMessaging() {
  useEffect(() => {
    requestPermission();

    const unsubscribe = onMessage(messaging, (payload) => {
      toast(<NotificationMessage notification={payload.notification} />);
      console.log(payload);
    });
    return unsubscribe;
  }, []);
}
