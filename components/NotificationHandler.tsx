'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onMessageListener } from '../lib/firebase';
import { registerFcmToken } from '../services/fcmService';
import { toast } from 'react-toastify';

interface NotificationHandlerProps {
  children: React.ReactNode;
}

/**
 * Component to handle FCM notifications and redirect to terms-acceptance
 */
export const NotificationHandler: React.FC<NotificationHandlerProps> = ({ children }) => {
  const router = useRouter();
  const [notification, setNotification] = useState<any>(null);
  
  useEffect(() => {
    // Register FCM token on component mount
    registerFcmToken();
    
    // Set up notification listener
    setupNotificationListener();
  }, []);
  
  /**
   * Setup foreground message listener with redirect logic
   */
  const setupNotificationListener = async () => {
    try {
      onMessageListener()
        .then((payload: any) => {
          setNotification(payload);
          
          // Handle different notification types
          const { type, action } = payload.data || {};
          
          // COMPLIANCE UPDATE - IMMEDIATE REDIRECT TO TERMS
          if (type === 'compliance_update' || action === 'FORCE_TERMS_ACCEPT') {
            handleComplianceUpdateRedirect(payload);
          }
          
          // FORCED LOGOUT
          if (type === 'forced_logout' || action === 'FORCE_LOGOUT') {
            handleForcedLogout(payload);
          }
          
          // COMPLIANCE REMINDER
          if (type === 'compliance_reminder' || action === 'ACCEPT_TERMS') {
            handleComplianceReminderRedirect(payload);
          }
          
          // Listen for next message
          setupNotificationListener();
        })
        .catch((err) => console.error('Notification listener error:', err));
    } catch (error) {
      console.error('Error setting up notification listener:', error);
    }
  };
  
  /**
   * Handle compliance update - IMMEDIATE REDIRECT TO TERMS
   */
  const handleComplianceUpdateRedirect = (payload: any) => {
    const notificationTitle = payload.notification?.title || 'Terms Updated';
    const notificationBody = payload.notification?.body || 'Please review and accept the updated terms.';
    
    // Show browser notification
    if (Notification.permission === 'granted') {
      const notification = new Notification(notificationTitle, {
        body: notificationBody,
        icon: '/favicon.ico',
        requireInteraction: true
      });
      
      notification.onclick = () => {
        window.focus();
        redirectImmediatelyToTerms();
      };
    }
    
    // Show toast notification
    toast.warning(notificationBody, {
      position: 'top-right',
      autoClose: 5000,
      onClose: () => redirectImmediatelyToTerms()
    });
    
    // IMMEDIATE REDIRECT TO TERMS PAGE
    redirectImmediatelyToTerms();
  };
  
  /**
   * Handle compliance reminder - REDIRECT TO TERMS
   */
  const handleComplianceReminderRedirect = (payload: any) => {
    const pendingCount = payload.data?.pendingCount || '1';
    
    // Show notification
    if (Notification.permission === 'granted') {
      const notification = new Notification('Action Required', {
        body: `You have ${pendingCount} pending terms to accept.`,
        icon: '/favicon.ico',
        requireInteraction: true
      });
      
      notification.onclick = () => {
        window.focus();
        redirectImmediatelyToTerms();
      };
    }
    
    // Show toast
    toast.warning(`You have ${pendingCount} pending terms to accept.`, {
      position: 'top-right',
      autoClose: 5000,
      onClose: () => redirectImmediatelyToTerms()
    });
    
    // Redirect to terms page
    redirectImmediatelyToTerms();
  };
  
  /**
   * Handle forced logout
   */
  const handleForcedLogout = (payload: any) => {
    const reason = payload.data?.reason || 'Your session has been invalidated. Please log in again.';
    
    // Show notification
    if (Notification.permission === 'granted') {
      const notification = new Notification('Session Expired', {
        body: reason,
        icon: '/favicon.ico',
        requireInteraction: true
      });
    }
    
    // Clear auth tokens
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    
    // Show toast
    toast.error(reason, {
      position: 'top-right',
      autoClose: 3000
    });
    
    // Redirect to login
    setTimeout(() => {
      router.push('/login');
    }, 1000);
  };
  
  /**
   * IMMEDIATE REDIRECT TO TERMS PAGE
   */
  const redirectImmediatelyToTerms = () => {
    // Force redirect to terms-acceptance page
    router.replace('/dnc/agent/terms-acceptance');
  };
  
  return <>{children}</>;
};
