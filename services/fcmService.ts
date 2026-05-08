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
      return false;
    }
    
    // Get auth token from local storage
    const authToken = localStorage.getItem('access_token');
    
    if (!authToken) {
      return false;
    }
    
    // Register token with backend
    const responseData = await api.post('/users/fcm-token', {
      fcm_token: fcmToken,
      device_type: 'web',
      device_id: navigator.userAgent
    });
    
    return true;
  } catch (error: any) {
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
      return false;
    }
    
    try {
      const response = await api.post('/fcm/register', { token: fcmToken });
      return response;
    } catch (error: any) {
      // Error registering FCM token
      throw error;
    }
    
    // Unregister token with backend
    const responseData = await api.delete('/users/fcm-token', {
      data: { fcm_token: fcmToken }
    });
    
    localStorage.removeItem('fcmToken');
    return true;
  } catch (error: any) {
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
    return { success: false, tokens: [] };
  }
};
