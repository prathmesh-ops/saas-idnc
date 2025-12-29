/**
 * Utility functions for testing compliance notifications
 */

export const simulateComplianceUpdate = () => {
  // Set pending compliance flag
  localStorage.setItem('pending_compliance', 'true');
  
  // Simulate FCM notification data
  const mockNotification = {
    notification: {
      title: 'Compliance Update Required',
      body: 'Terms and conditions have been updated. Please review and accept to continue.',
    },
    data: {
      type: 'compliance_update',
      action: 'FORCE_TERMS_ACCEPT',
    }
  };
  
  // Store for testing
  localStorage.setItem('mock_compliance_notification', JSON.stringify(mockNotification));
  
  console.log('Compliance update simulated. Refresh or focus the tab to see the notification.');
};

export const clearComplianceSimulation = () => {
  localStorage.removeItem('pending_compliance');
  localStorage.removeItem('mock_compliance_notification');
  console.log('Compliance simulation cleared.');
};

export const checkComplianceStatus = () => {
  const hasPending = localStorage.getItem('pending_compliance') === 'true';
  const notification = localStorage.getItem('mock_compliance_notification');
  
  console.log('Compliance Status:', {
    hasPendingCompliance: hasPending,
    mockNotification: notification ? JSON.parse(notification) : null
  });
  
  return { hasPendingCompliance: hasPending, mockNotification: notification };
};
