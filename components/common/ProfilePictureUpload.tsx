import React, { useState } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import profilePictureService from '@/services/profilePictureService';
import { UserAvatar } from './UserAvatar';
import { toast } from 'react-toastify';
import { ProfilePictureCropper } from './ProfilePictureCropper';

interface ProfilePictureUploadProps {
  currentProfilePicture?: string | null;
  firstName?: string;
  lastName?: string;
  onUpdate: (newUrl: string | null) => void;
  isAgent?: boolean;
  agentId?: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function ProfilePictureUpload({
  currentProfilePicture,
  firstName,
  lastName,
  onUpdate,
  isAgent = false,
  agentId,
  size = 'xl',
}: ProfilePictureUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentProfilePicture || null);
  const [showCropper, setShowCropper] = useState(false);

  const handleCropComplete = async (croppedBlob: Blob) => {
    if (!croppedBlob) return;

    setUploading(true);
    setShowCropper(false);

    try {
      // Convert blob to file
      const croppedFile = new File([croppedBlob], 'cropped-profile.jpg', { type: 'image/jpeg' });
      
      // Upload using the service
      const s3Url = await profilePictureService.uploadProfilePicture(croppedFile, isAgent ? agentId : undefined);
      
      // Update preview and notify parent
      setPreviewUrl(s3Url);
      onUpdate(s3Url);
      toast.success('Profile picture updated successfully');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Upload failed';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setUploading(false);
    }
  };

  const handleCropCancel = () => {
    setShowCropper(false);
  };

  const handleRemove = async () => {
    setUploading(true);
    setError(null);

    try {
      await profilePictureService.removeProfilePicture(isAgent ? agentId : undefined);
      
      setPreviewUrl(null);
      onUpdate(null);
      toast.success('Profile picture removed successfully');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to remove profile picture';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setUploading(false);
    }
  };

  const handleUploadClick = () => {
    setShowCropper(true);
  };

  return (
    <>
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <UserAvatar
            firstName={firstName}
            lastName={lastName}
            profilePicture={previewUrl}
            size={size}
            className="transition-transform hover:scale-105"
          />
          
          {/* Camera overlay - always visible */}
          <div
            className="absolute bottom-0 right-0 bg-[#1F56A3] rounded-full p-2 shadow-lg cursor-pointer hover:bg-[#192B42] transition-colors"
            onClick={handleUploadClick}
          >
            {uploading ? (
              <Loader2 className="w-4 h-4 text-white animate-spin" />
            ) : (
              <Camera className="w-4 h-4 text-white" />
            )}
          </div>
        </div>

      
      </div>

      {/* Cropper Modal */}
      {showCropper && (
        <ProfilePictureCropper
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
          currentProfilePicture={currentProfilePicture}
          onRemove={handleRemove}
        />
      )}
    </>
  );
}
