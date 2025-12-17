import api from "./api";

// Get auth token from localStorage
const getAuthHeaders = () => {
  const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
  return {
    Authorization: token ? `Bearer ${token}` : "",
    "Content-Type": "application/json",
  };
};

interface Settings {
  enableNationalDNC: boolean;
  autoComplianceCheck: boolean;
  retentionDays: number;
  requireApproval: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
}

export const settingsService = {
  // Get all settings
  async get(): Promise<Settings> {
    try {
      const response = await api.get('/settings', {
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error: any) {
      // Return default settings if API fails
      return {
        enableNationalDNC: true,
        autoComplianceCheck: true,
        retentionDays: 365,
        requireApproval: false,
        emailNotifications: true,
        smsNotifications: false,
      };
    }
  },

  // Update settings
  async update(settings: Settings): Promise<Settings> {
    try {
      const response = await api.put('/settings', settings, {
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update settings');
    }
  },

  // Send test notification
  async sendTestNotification(type: 'email' | 'sms'): Promise<void> {
    try {
      await api.post('/settings/test-notification', { type }, {
        headers: getAuthHeaders(),
      });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send test notification');
    }
  },
};

export default settingsService;
