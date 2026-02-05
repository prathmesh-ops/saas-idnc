// Notification service for admin alerts
export interface NotificationData {
  type: "removal_request" | "other";
  title: string;
  message: string;
  data?: any;
  recipients: string[]; // Array of admin user IDs or emails
}

export interface EmailNotificationData {
  to: string[];
  subject: string;
  htmlBody: string;
  textBody?: string;
}

class NotificationService {
  // In production, this would integrate with your actual email service
  // (SendGrid, AWS SES, etc.) and real-time notification system

  async sendNotification(notification: NotificationData): Promise<void> {
    try {
      console.log("Sending notification:", notification);

      // Send email notification
      await this.sendEmailNotification(notification);

      // Send real-time notification (WebSocket, push notification, etc.)
      await this.sendRealTimeNotification(notification);

      // Log the notification for audit purposes
      await this.logNotification(notification);
    } catch (error) {
      console.error("Failed to send notification:", error);
      throw error;
    }
  }

  private async sendEmailNotification(notification: NotificationData): Promise<void> {
    // Mock email service - replace with actual implementation
    const emailData = this.formatEmailNotification(notification);
    
    console.log("Email notification data:", emailData);
    
    // In production, you would use your email service here:
    // await emailService.send(emailData);
    
    // Mock implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log(`Email sent to: ${emailData.to.join(", ")}`);
        resolve();
      }, 100);
    });
  }

  private async sendRealTimeNotification(notification: NotificationData): Promise<void> {
    // Mock real-time notification - replace with WebSocket or push notification service
    console.log("Real-time notification:", notification);
    
    // In production, you would:
    // 1. Send via WebSocket to connected admin clients
    // 2. Send push notification via service like Firebase Cloud Messaging
    // 3. Update in-app notification center
    
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log(`Real-time notification sent to admins`);
        resolve();
      }, 50);
    });
  }

  private async logNotification(notification: NotificationData): Promise<void> {
    // Log notification for audit and compliance
    const logEntry = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      recipients: notification.recipients,
      data: notification.data,
      sent_at: new Date().toISOString(),
    };

    console.log("Notification logged:", logEntry);
    
    // In production, save to database:
    // await db.collection('notification_logs').insertOne(logEntry);
  }

  private formatEmailNotification(notification: NotificationData): EmailNotificationData {
    let subject = notification.title;
    let htmlBody = "";
    let textBody = "";

    switch (notification.type) {
      case "removal_request":
        const requestData = notification.data;
        subject = `New DNC Entry Removal Request - ${requestData?.entry_first_name} ${requestData?.entry_last_name}`;
        
        htmlBody = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #1F56A3, #192B42); color: white; padding: 20px; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0; font-size: 24px;">DNC Removal Request</h1>
              <p style="margin: 5px 0 0 0; opacity: 0.9;">Action Required: Review Request</p>
            </div>
            
            <div style="background: #f9f9f9; padding: 20px; border: 1px solid #e0e0e0; border-top: none;">
              <h2 style="color: #333; margin-top: 0;">Request Details</h2>
              
              <div style="background: white; padding: 15px; border-radius: 5px; margin: 15px 0; border-left: 4px solid #1F56A3;">
                <p style="margin: 5px 0;"><strong>Entry Name:</strong> ${requestData?.entry_first_name} ${requestData?.entry_last_name}</p>
                <p style="margin: 5px 0;"><strong>Phone Number:</strong> ${requestData?.entry_phone_number}</p>
                <p style="margin: 5px 0;"><strong>Requested By:</strong> ${requestData?.requested_by_name}</p>
                <p style="margin: 5px 0;"><strong>Requested At:</strong> ${new Date(requestData?.created_at).toLocaleString()}</p>
              </div>
              
              <div style="background: #fff3cd; padding: 15px; border-radius: 5px; margin: 15px 0; border-left: 4px solid #ffc107;">
                <h3 style="margin-top: 0; color: #856404;">Agent Notes:</h3>
                <p style="margin: 5px 0; color: #856404;">${requestData?.agent_notes}</p>
              </div>
              
              ${requestData?.proof_files && requestData.proof_files.length > 0 ? `
                <div style="margin: 15px 0;">
                  <h3 style="color: #333;">Supporting Documents (${requestData.proof_files.length}):</h3>
                  <ul style="margin: 10px 0; padding-left: 20px;">
                    ${requestData.proof_files.map((file: any) => 
                      `<li style="margin: 5px 0;">📎 ${file.name} (${this.formatFileSize(file.size)})</li>`
                    ).join('')}
                  </ul>
                </div>
              ` : ''}
              
              <div style="text-align: center; margin: 25px 0;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/dnc/admin/removal-requests" 
                   style="background: linear-gradient(135deg, #1F56A3, #192B42); color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                  Review Request Now
                </a>
              </div>
            </div>
            
            <div style="background: #f0f0f0; padding: 15px; text-align: center; border-radius: 0 0 8px 8px; font-size: 12px; color: #666;">
              <p style="margin: 0;">This is an automated message from the IDNC Compliance System.</p>
              <p style="margin: 5px 0 0 0;">Please do not reply to this email.</p>
            </div>
          </div>
        `;
        
        textBody = `
DNC Entry Removal Request - Action Required

Request Details:
- Entry Name: ${requestData?.entry_first_name} ${requestData?.entry_last_name}
- Phone Number: ${requestData?.entry_phone_number}
- Requested By: ${requestData?.requested_by_name}
- Requested At: ${new Date(requestData?.created_at).toLocaleString()}

Agent Notes:
${requestData?.agent_notes}

${requestData?.proof_files && requestData.proof_files.length > 0 ? 
  `Supporting Documents (${requestData.proof_files.length}):\n${requestData.proof_files.map((file: any) => 
    `- ${file.name} (${this.formatFileSize(file.size)})`
  ).join('\n')}` : ''
}

Please review this request at: ${process.env.NEXT_PUBLIC_APP_URL}/dnc/admin/removal-requests

This is an automated message from the IDNC Compliance System.
        `;
        break;

      default:
        htmlBody = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #1F56A3, #192B42); color: white; padding: 20px; border-radius: 8px;">
              <h1 style="margin: 0;">${notification.title}</h1>
            </div>
            <div style="background: #f9f9f9; padding: 20px; border: 1px solid #e0e0e0;">
              <p>${notification.message}</p>
            </div>
          </div>
        `;
        textBody = `${notification.title}\n\n${notification.message}`;
        break;
    }

    return {
      to: notification.recipients,
      subject,
      htmlBody,
      textBody,
    };
  }

  private formatFileSize(bytes: number): string {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  }

  // Helper method to get admin recipients
  async getAdminRecipients(tenantId: string): Promise<string[]> {
    // Mock implementation - in production, query your database for admin users
    const mockAdmins = [
      "admin@company.com",
      "compliance@company.com",
      "supervisor@company.com"
    ];
    
    console.log(`Getting admin recipients for tenant: ${tenantId}`);
    return mockAdmins;
  }

  // Specific method for removal request notifications
  async sendRemovalRequestNotification(requestData: any): Promise<void> {
    const tenantId = requestData.tenant_id;
    const recipients = await this.getAdminRecipients(tenantId);

    const notification: NotificationData = {
      type: "removal_request",
      title: `New DNC Removal Request: ${requestData.entry_first_name} ${requestData.entry_last_name}`,
      message: `A new removal request has been submitted for DNC entry ${requestData.entry_phone_number}. Please review and approve or reject.`,
      data: requestData,
      recipients,
    };

    await this.sendNotification(notification);
  }
}

// Singleton instance
export const notificationService = new NotificationService();

// Export for use in API routes
export default notificationService;
