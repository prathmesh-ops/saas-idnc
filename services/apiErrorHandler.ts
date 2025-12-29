/**
 * API Error Handler Service
 * Handles API errors and dispatches custom events for compliance notifications
 */

export interface ApiError {
  statusCode: number;
  timestamp: string;
  path: string;
  method: string;
  error: string;
  message: string;
  title?: string;
  showPopup?: boolean;
  data?: any;
}

/**
 * Handle API errors and dispatch events for compliance notifications
 */
export const handleApiError = (error: ApiError) => {
  // Log the error for debugging
  console.error('API Error:', error);
  
  // Check if this is a compliance-related error
  if (error.statusCode === 403 && error.error === 'SESSION_INVALIDATED') {
    // Dispatch custom event for the NotificationHandler
    const event = new CustomEvent('api_error', {
      detail: error
    });
    
    window.dispatchEvent(event);
    
    // Store the error for tab focus detection
    localStorage.setItem('session_invalidated_error', JSON.stringify(error));
    localStorage.setItem('pending_compliance', 'true');
  }
};

/**
 * Check for existing session invalidated error
 */
export const checkSessionInvalidated = (): ApiError | null => {
  const storedError = localStorage.getItem('session_invalidated_error');
  if (storedError) {
    try {
      return JSON.parse(storedError);
    } catch (error) {
      console.error('Error parsing stored session invalidated error:', error);
      localStorage.removeItem('session_invalidated_error');
    }
  }
  return null;
};

/**
 * Clear session invalidated error
 */
export const clearSessionInvalidated = () => {
  localStorage.removeItem('session_invalidated_error');
  localStorage.removeItem('pending_compliance');
};

/**
 * Simulate a 403 session invalidated error for testing
 */
export const simulateSessionInvalidatedError = () => {
  const mockError: ApiError = {
    statusCode: 403,
    timestamp: new Date().toISOString(),
    path: "/api/v1/organizations/dashboard/admin",
    method: "GET",
    error: "SESSION_INVALIDATED",
    message: "Your session has been invalidated due to compliance terms update. Please log in again to accept the new terms.",
    title: "Session Expired",
    showPopup: true,
    data: {
      reason: "compliance terms update",
      requiresReLogin: "No"
    }
  };
  
  handleApiError(mockError);
  console.log('Session invalidated error simulated. Check for toast and modal notifications.');
};
