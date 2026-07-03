import api from './api';

// TypeScript interfaces
export interface PresignedUrlResponse {
  presignedUrl: string;
  fileUrl: string;
}

export interface ProfilePictureUploadRequest {
  fileType: 'image/jpeg' | 'image/jpg' | 'image/png';
}

/**
 * Validate profile picture file
 */
export function validateProfilePicture(file: File): { valid: boolean; error?: string } {
  // Check file type
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'Only JPG, JPEG, and PNG files are allowed' };
  }
  
  // Check file size (5MB)
  const maxSize = 5 * 1024 * 1024;
  if (file.size > maxSize) {
    return { valid: false, error: 'File size must be less than 5MB' };
  }
  
  return { valid: true };
}

class ProfilePictureService {
  /**
   * Get presigned URL for upload
   */
  async getPresignedUrl(fileType: string, agentId?: number): Promise<PresignedUrlResponse> {
    try {
      const endpoint = agentId 
        ? `/agents/${agentId}/profile-picture/upload-url` 
        : '/users/me/profile-picture/upload-url';
      
      console.log('ProfilePictureService.getPresignedUrl - endpoint:', endpoint, 'agentId:', agentId);
      const response = await api.post<PresignedUrlResponse>(endpoint, { fileType });
      console.log('ProfilePictureService.getPresignedUrl - response:', response);
      return response;
    } catch (error: any) {
      console.error('ProfilePictureService.getPresignedUrl - error:', error);
      throw new Error(error.response?.data?.message || 'Failed to get presigned URL');
    }
  }
  
  /**
   * Upload file to S3 using presigned URL
   */
  async uploadToS3(presignedUrl: string, file: File): Promise<void> {
    try {
      console.log('ProfilePictureService.uploadToS3 - presignedUrl:', presignedUrl);
      const response = await fetch(presignedUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': file.type,
        },
        body: file,
      });
      
      console.log('ProfilePictureService.uploadToS3 - response status:', response.status);
      if (!response.ok) {
        const errorText = await response.text();
        console.error('ProfilePictureService.uploadToS3 - error response:', errorText);
        throw new Error(`Failed to upload file to S3: ${response.status} ${errorText}`);
      }
    } catch (error) {
      console.error('ProfilePictureService.uploadToS3 - error:', error);
      throw new Error('Failed to upload file to S3');
    }
  }
  
  /**
   * Update profile picture URL
   */
  async updateProfilePicture(profilePicture: string | null, agentId?: number): Promise<any> {
    try {
      const endpoint = agentId 
        ? `/agents/${agentId}/profile-picture` 
        : '/users/me/profile-picture';
      
      const method = profilePicture === null ? 'DELETE' : 'PATCH';
      
      console.log('ProfilePictureService.updateProfilePicture - endpoint:', endpoint, 'method:', method, 'agentId:', agentId);
      
      if (method === 'DELETE') {
        return await api.delete(endpoint);
      } else {
        return await api.patch(endpoint, { profilePicture });
      }
    } catch (error: any) {
      console.error('ProfilePictureService.updateProfilePicture - error:', error);
      throw new Error(error.response?.data?.message || 'Failed to update profile picture');
    }
  }
  
  /**
   * Remove profile picture (alias for updateProfilePicture with null)
   */
  async removeProfilePicture(agentId?: number): Promise<any> {
    return this.updateProfilePicture(null, agentId);
  }
  
  /**
   * Complete upload flow: get presigned URL, upload to S3, update profile
   */
  async uploadProfilePicture(
    file: File,
    agentId?: number
  ): Promise<string> {
    // Validate file
    const validation = validateProfilePicture(file);
    if (!validation.valid) {
      throw new Error(validation.error);
    }
    
    // Step 1: Get presigned URL
    const { presignedUrl, fileUrl } = await this.getPresignedUrl(file.type, agentId);
    
    // Step 2: Upload to S3
    await this.uploadToS3(presignedUrl, file);
    
    // Step 3: Update user profile with the fileUrl from backend
    await this.updateProfilePicture(fileUrl, agentId);
    
    return fileUrl;
  }
}

export default new ProfilePictureService();
