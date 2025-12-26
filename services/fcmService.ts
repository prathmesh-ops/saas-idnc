import api from './api';
import { requestNotificationPermission } from '../lib/firebase';

/**
 * Register FCM token with backend server
 */
export const registerFcmToken = async (): Promise<boolean> => {
  try {
    // Get FCM token
    const fcmToken = await requestNotificationPermission();
    
    if (!fcmToken) {
      console.log('[FCM Service] No FCM token available');
      return false;
    }
    
    console.log('[FCM Service] Token to register:', fcmToken);
    
    // Get auth token from local storage
    const authToken = localStorage.getItem('access_token');
    
    if (!authToken) {
      console.log('[FCM Service] User not authenticated');
      return false;
    }
    
    // Register token with backend
    const responseData = await api.post('/users/fcm-token', {
      fcm_token: fcmToken,
      device_type: 'web',
      device_id: navigator.userAgent
    });
    
    console.log('[FCM Service] Token registered successfully');
    console.log('[FCM Service] Response data:', responseData);
    return true;
  } catch (error: any) {
    console.error('[FCM Service] Error registering FCM token:', error);
    
    // More detailed error logging
    if (error.response) {
      console.error('[FCM Service] Server response:', error.response.status, error.response.data);
    } else if (error.request) {
      console.error('[FCM Service] No response received:', error.request);
    } else {
      console.error('[FCM Service] Request setup error:', error.message);
    }
    
    return false;
  }
};

/**
 * Unregister FCM token from backend server
 */
export const unregisterFcmToken = async (): Promise<boolean> => {
  try {
    const fcmToken = localStorage.getItem('fcmToken');
    const authToken = localStorage.getItem('access_token');
    
    if (!fcmToken || !authToken) {
      console.log('[FCM Service] No token or auth token available for unregistration');
      return false;
    }
    
    console.log('[FCM Service] Unregistering token:', fcmToken);
    
    // Unregister token with backend
    const responseData = await api.delete('/users/fcm-token', {
      data: { fcm_token: fcmToken }
    });
    
    console.log('[FCM Service] Token unregistered successfully');
    console.log('[FCM Service] Response data:', responseData);
    localStorage.removeItem('fcmToken');
    return true;
  } catch (error: any) {
    console.error('[FCM Service] Error unregistering FCM token:', error);
    
    // More detailed error logging
    if (error.response) {
      console.error('[FCM Service] Server response:', error.response.status, error.response.data);
    } else if (error.request) {
      console.error('[FCM Service] No response received:', error.request);
    } else {
      console.error('[FCM Service] Request setup error:', error.message);
    }
    
    return false;
  }
};

/**
 * Get user's FCM tokens from backend
 */
export const getUserFcmTokens = async () => {
  try {
    const authToken = localStorage.getItem('access_token');
    
    if (!authToken) {
      return { success: false, tokens: [] };
    }
    
    const response = await api.get('/users/fcm-tokens', {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    return { 
      success: true, 
      tokens: response.data.data || [] 
    };
  } catch (error) {
    console.error('Error fetching FCM tokens:', error);
    return { success: false, tokens: [] };
  }
};
