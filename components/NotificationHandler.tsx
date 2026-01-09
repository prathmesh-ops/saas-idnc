'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onMessageListener } from '../lib/firebase';
import { registerFcmToken } from '../services/fcmService';
import { toast } from 'react-toastify';
import { ComplianceUpdateModal } from './ComplianceUpdateModal';
import { checkSessionInvalidated, clearSessionInvalidated } from '../services/apiErrorHandler';

interface NotificationHandlerProps {
  children: React.ReactNode;
}

/**
 * Component to handle FCM notifications and redirect to terms-acceptance
 */
export const NotificationHandler: React.FC<NotificationHandlerProps> = ({ children }) => {
  const router = useRouter();
  const [notification, setNotification] = useState<any>(null);
  const [showComplianceModal, setShowComplianceModal] = useState(false);
  const [complianceNotificationData, setComplianceNotificationData] = useState<any>(null);
  const [hasShownTabNotification, setHasShownTabNotification] = useState(false);
  const [notificationId, setNotificationId] = useState<string | null>(null); // Prevent duplicates
  const [isSessionInvalidated, setIsSessionInvalidated] = useState(false);
  const [isProcessingNotification, setIsProcessingNotification] = useState(false); // Global flag
  
  useEffect(() => {
    // Register FCM token on component mount
    registerFcmToken();
    
    // Set up notification listener
    setupNotificationListener();
    
    // Set up tab focus detection
    setupTabFocusDetection();
    
    // Set up API error handler
    setupApiErrorHandler();
    
    // Set up service worker message listener
    setupServiceWorkerListener();
  }, []);

  // Centralized admin check function
  const isAdminUser = () => {
    try {
      const user = localStorage.getItem('user');
      if (!user) return false;
      const userData = JSON.parse(user);
      const role = userData?.role_code?.toLowerCase();
      return role === 'organization_admin' || role === 'administrator' || role === 'super_admin';
    } catch (error) {
      console.error('Error checking user role:', error);
      return false;
    }
  };

  // Handle 403 COMPLIANCE_PENDING error - show popup without notification
  const handleCompliancePendingError = (errorData: any) => {
    console.log('Handling COMPLIANCE_PENDING error:', errorData);
    
    // Check if user is authenticated first
    const token = localStorage.getItem('access_token');
    const user = localStorage.getItem('user');
    if (!token || !user) {
      console.log('User not authenticated - blocking compliance popup');
      return;
    }
    
    // Block ALL compliance features for admin users - CHECK FIRST
    if (isAdminUser()) {
      console.log('Admin user detected - blocking compliance popup');
      return;
    }
    
    // If user is on login page, terms-acceptance page, or just logged in, don't show popup
    // Let AuthProvider handle the redirect instead
    if (typeof window !== 'undefined') {
      const currentPath = window.location.pathname;
      if (currentPath === '/dnc/login' || currentPath === '/dnc' || currentPath === '/dnc/agent/terms-acceptance') {
        console.log('User on login/terms page - skipping compliance popup');
        // Remove compliance popup flag if it exists
        localStorage.removeItem('compliance_popup_showing');
        // Set flags for AuthProvider to detect (only if not already on terms page)
        if (currentPath !== '/dnc/agent/terms-acceptance') {
          localStorage.setItem('user_accepted_all_terms', 'false');
          localStorage.setItem('pending_terms_count', '1');
          // Trigger auth check to redirect
          if ((window as any).triggerAuthCheck) {
            (window as any).triggerAuthCheck();
          }
        }
        return;
      }
    }
    
    // Prevent if modal is already showing
    if (showComplianceModal) {
      console.log('Compliance modal already showing, skipping');
      return;
    }
    
    // Prevent multiple simultaneous notifications
    if (isProcessingNotification) {
      console.log('Already processing notification, skipping');
      return;
    }
    
    setIsProcessingNotification(true);
    
    // Clear terms acceptance flags when compliance error is received (for mid-session updates)
    localStorage.removeItem('user_accepted_all_terms');
    // Set pending terms count to trigger terms acceptance flow
    localStorage.setItem('pending_terms_count', '1');
    
    // Set flag to prevent AuthProvider from redirecting to login (only when showing popup)
    localStorage.setItem('compliance_popup_showing', 'true');
    
    // Show compliance modal immediately WITHOUT toast notification
    setComplianceNotificationData({
      notification: {
        title: errorData.title || 'Compliance Required',
        body: errorData.message || 'You have pending compliance terms to accept. Please review and accept the terms to continue.'
      },
      data: { 
        type: 'compliance_update',
        reason: errorData.data?.reason || 'compliance_pending',
        requiresReLogin: errorData.data?.requiresReLogin || false,
        redirectTo: errorData.data?.redirectTo || '/compliance'
      }
    });
    setShowComplianceModal(true);
    
    // Reset processing flag after delay
    setTimeout(() => {
      setIsProcessingNotification(false);
    }, 2000);
  };

  // Centralized function to handle all compliance notifications
  const handleComplianceNotification = (payload: any, source: string) => {
    console.log(`Compliance notification from ${source}:`, payload,isAdminUser());
    
    // Check if user is authenticated first
    const token = localStorage.getItem('access_token');
    const user = localStorage.getItem('user');
    if (!token || !user) {
      console.log('User not authenticated - blocking compliance notification');
      return;
    }
    
    // Block ALL compliance features for admin users - CHECK FIRST
    if (isAdminUser()) {
      console.log('Admin user detected - blocking ALL compliance notifications');
      return;
    }
    
    // Prevent if modal is already showing
    if (showComplianceModal) {
      console.log('Compliance modal already showing, skipping');
      return;
    }
    
    // Prevent multiple simultaneous notifications
    if (isProcessingNotification) {
      console.log('Already processing notification, skipping');
      return;
    }
    
    // Generate unique notification ID to prevent duplicates
    const messageId = payload.messageId || payload.from || JSON.stringify(payload.data);
    if (notificationId === messageId) {
      console.log('Duplicate notification detected, skipping');
      return;
    }
    
    setIsProcessingNotification(true);
    setNotificationId(messageId);
    
    // Clear terms acceptance flags when compliance update is received
    localStorage.removeItem('user_accepted_all_terms');
    localStorage.removeItem('pending_terms_count');
    
    // Set flag to prevent AuthProvider from redirecting to login
    localStorage.setItem('compliance_popup_showing', 'true');
    
    const notificationTitle = payload.notification?.title || 'Compliance Update';
    const notificationBody = payload.notification?.body || 'Please review and accept the updated terms.';
    
    console.log('About to show toast:', { notificationTitle, notificationBody });
    
    // Show toast notification and modal simultaneously
    toast.warning(notificationTitle, {
      position: 'top-right',
      autoClose: 5000,
    });
    
    console.log('Toast called, showing modal');
    
    // Show compliance modal immediately
    setComplianceNotificationData(payload);
    setShowComplianceModal(true);
    
    // Show browser notification if permission granted
    if (Notification.permission === 'granted') {
      console.log('Showing browser notification');
      const notification = new Notification(notificationTitle, {
        body: notificationBody,
        icon: '/favicon.ico',
        requireInteraction: true
      });
      
      notification.onclick = () => {
        window.focus();
        setComplianceNotificationData(payload);
        setShowComplianceModal(true);
      };
    } else {
      console.log('Browser notification permission not granted');
    }
    
    // Reset processing flag after delay
    setTimeout(() => {
      setIsProcessingNotification(false);
    }, 2000);
  };
  const setupServiceWorkerListener = () => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      const handleMessage = (event: MessageEvent) => {
        if (event.data && event.data.type === 'PUSH_MESSAGE') {
          console.log('Received message from service worker:', event.data.data);
          
          // Handle different notification types
          const payload = event.data.data;
          const { type, action } = payload.data || {};
          console.log('Service worker message type/action:', { type, action });
          
          // COMPLIANCE UPDATE - Use centralized handler
          if (type === 'compliance_update' || action === 'FORCE_TERMS_ACCEPT') {
            console.log('Handling compliance update from service worker');
            handleComplianceNotification(payload, 'service worker');
          }
          // FORCED LOGOUT - Use centralized handler
          else if (type === 'forced_logout' || action === 'FORCE_LOGOUT') {
            console.log('Handling forced logout as compliance update from service worker');
            handleComplianceNotification(payload, 'service worker');
          }
          // COMPLIANCE REMINDER - Use centralized handler
          else if (type === 'compliance_reminder' || action === 'ACCEPT_TERMS') {
            console.log('Handling compliance reminder from service worker');
            handleComplianceNotification(payload, 'service worker');
          }
        }
      };

      navigator.serviceWorker.addEventListener('message', handleMessage);
      
      return () => {
        navigator.serviceWorker.removeEventListener('message', handleMessage);
      };
    }
  };

  /**
   * Setup API error handler for 403 session invalidated
   */
  const setupApiErrorHandler = () => {
    //                                                                                                         Listen for custom API error events
    const handleApiError = (event: CustomEvent) => {
      const error = event.detail;
      
      if (error.statusCode === 403 && error.error === 'SESSION_INVALIDATED') {
        handleSessionInvalidated(error);
      }
    };

    // Add event listener
    window.addEventListener('api_error', handleApiError as EventListener);

    // Cleanup
    return () => {
      window.removeEventListener('api_error', handleApiError as EventListener);
    };
  };

  /**
   * Handle session invalidated error
   */
  const handleSessionInvalidated = (errorData: any) => {
    console.log('Session invalidated error received:', errorData);
    
    // Use centralized handler for consistency
    handleComplianceNotification(errorData, 'API error');
  };

  /**
   * Setup tab focus detection for same-tab notifications
   */
  const setupTabFocusDetection = () => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && !hasShownTabNotification) {
        // Tab became visible, check for compliance updates
        checkComplianceUpdates();
      }
    };

    const handleWindowFocus = () => {
      if (!hasShownTabNotification) {
        // Window gained focus, check for compliance updates
        checkComplianceUpdates();
      }
    };

    // Add event listeners
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleWindowFocus);

    // Cleanup
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleWindowFocus);
    };
  };

  /**
   * Check for compliance updates and show notification if needed
   */
  const checkComplianceUpdates = async () => {
    try {
      // Check if user is authenticated first
      const token = localStorage.getItem('access_token');
      const user = localStorage.getItem('user');
      if (!token || !user) {
        console.log('User not authenticated - skipping compliance updates check');
        return;
      }
      
      // Block notifications for admin users
      if (isAdminUser()) {
        console.log('Admin user detected - blocking compliance updates check');
        return;
      }
      
      // Check if user has pending compliance terms
      const authToken = localStorage.getItem('access_token');
      if (!authToken) return;

      // Check for session invalidated error first
      const sessionError = checkSessionInvalidated();
      if (sessionError) {
        handleSessionInvalidated(sessionError);
        clearSessionInvalidated();
        return;
      }

      // You can add an API call here to check compliance status
      // For now, we'll simulate a compliance check
      const hasPendingCompliance = localStorage.getItem('pending_compliance') === 'true';
      
      if (hasPendingCompliance) {
        // Use centralized handler for consistency
        handleComplianceNotification({
          notification: {
            title: 'Compliance Update',
            body: 'Compliance updates require your attention.'
          },
          data: { type: 'compliance_update' }
        }, 'tab focus');
        
        setHasShownTabNotification(true);
      }
    } catch (error) {
      console.error('Error checking compliance updates:', error);
    }
  };
  
  /**
   * Setup foreground message listener with redirect logic
   */
  const setupNotificationListener = async () => {
    try {
      console.log('Setting up FCM message listener...');
      onMessageListener()
        .then((payload: any) => {
          console.log('FCM message received:', payload);
          setNotification(payload);
          
          // Handle different notification types
          const { type, action } = payload.data || {};
          console.log('FCM message type/action:', { type, action });
          
          // COMPLIANCE UPDATE - Use centralized handler
          if (type === 'compliance_update' || action === 'FORCE_TERMS_ACCEPT') {
            console.log('Handling compliance update FCM message');
            handleComplianceNotification(payload, 'FCM foreground');
          }
          // FORCED LOGOUT - Use centralized handler
          else if (type === 'forced_logout' || action === 'FORCE_LOGOUT') {
            console.log('Handling forced logout as compliance update FCM message');
            handleComplianceNotification(payload, 'FCM foreground');
          }
          // COMPLIANCE REMINDER - Use centralized handler
          else if (type === 'compliance_reminder' || action === 'ACCEPT_TERMS') {
            console.log('Handling compliance reminder FCM message');
            handleComplianceNotification(payload, 'FCM foreground');
          }
          
          // Listen for next message
          setupNotificationListener();
        })
        .catch((err) => {
          console.error('FCM notification listener error:', err);
          setupNotificationListener();
        });
    } catch (error) {
      console.error('Error setting up notification listener:', error);
    }
  };
  
  /**
   * Handle compliance reminder - REDIRECT TO TERMS
   */
  const handleComplianceReminderRedirect = (payload: any) => {
    console.log('Compliance reminder received:', payload);
    
    // Use centralized handler for consistency
    handleComplianceNotification(payload, 'compliance reminder');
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
  
  // Make the compliance error handler available globally for API error handling
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).handleCompliancePendingError = handleCompliancePendingError;
    }
    
    return () => {
      if (typeof window !== 'undefined') {
        delete (window as any).handleCompliancePendingError;
      }
    };
  }, [handleCompliancePendingError]);

  return (
    <>
      {children}
      <ComplianceUpdateModal
        isOpen={showComplianceModal}
        setShowComplianceModal={setShowComplianceModal}
        onClose={() => {
          console.log('Modal onClose called from parent');
          console.log('Current showComplianceModal state:', showComplianceModal);
          setShowComplianceModal(false);
          setIsSessionInvalidated(false);
          // Clear flag to allow AuthProvider to work normally
          localStorage.removeItem('compliance_popup_showing');
          console.log('Modal state cleared in parent');
          
          // Force close after a delay to ensure it closes
          setTimeout(() => {
            setShowComplianceModal(false);
            console.log('Force close applied in parent');
          }, 50);
        }}
        notificationData={complianceNotificationData}
        isSessionInvalidated={isSessionInvalidated}
      />
    </>
  );
};
