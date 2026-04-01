import axios from 'axios';
import api from './api';

interface PresignedUrlResponse {
  presignedUrl: string;
  fileUrl: string;
}

export const uploadOrganizationImage = async (
  file: File,
  organizationId: string,
  type: 'logo' | 'favicon',
  accessToken: string
): Promise<string> => {
  try {
    // Step 1: Get presigned URL from backend
    const fileExtension = file.name.split('.').pop();
    const key = `organizations/${type}s/${organizationId}-${type}.${fileExtension}`;
    
    const data = await api.post<PresignedUrlResponse>(
      '/storage/presigned-url',
      { key, expiresIn: 3600 }
    );

    // Step 2: Upload file directly to S3 using presigned URL
    // Send file as binary data (matching curl --data-binary format)
    await axios.put(data.presignedUrl, file, {
      headers: {
        'Content-Type': file.type,
      },
      transformRequest: [(data) => data], // Prevent axios from transforming the data
    });

    // Step 3: Return the final file URL
    return data.fileUrl;
  } catch (error) {
    console.error('Upload failed:', error);
    throw new Error('Failed to upload image');
  }
};

// Generic upload function for any file type
export const uploadFile = async (
  file: File,
  key: string,
  accessToken: string
): Promise<string> => {
  try {
    // Step 1: Get presigned URL from backend
    const data = await api.post<PresignedUrlResponse>(
      '/storage/presigned-url',
      { key, expiresIn: 3600 }
    );

    // Step 2: Upload file directly to S3 using presigned URL
    // Send file as binary data (matching curl --data-binary format)
    await axios.put(data.presignedUrl, file, {
      headers: {
        'Content-Type': file.type,
      },
      transformRequest: [(data) => data], // Prevent axios from transforming the data
    });

    // Step 3: Return the final file URL
    return data.fileUrl;
  } catch (error) {
    console.error('Upload failed:', error);
    throw new Error('Failed to upload file');
  }
};

export default {
  uploadOrganizationImage,
  uploadFile,
};
