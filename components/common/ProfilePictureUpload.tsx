import React, { useState, useRef } from 'react';
import { Upload, X, Camera, Loader2 } from 'lucide-react';
import profilePictureService, { validateProfilePicture } from '@/services/profilePictureService';
import { UserAvatar } from './UserAvatar';
import { toast } from 'react-toastify';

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
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file
    const validation = validateProfilePicture(file);
    if (!validation.valid) {
      setError(validation.error || 'Invalid file');
      toast.error(validation.error || 'Invalid file');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      // Upload using the service
      const s3Url = await profilePictureService.uploadProfilePicture(file, isAgent ? agentId : undefined);
      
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
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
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
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative group cursor-pointer" onClick={handleUploadClick}>
        <UserAvatar
          firstName={firstName}
          lastName={lastName}
          profilePicture={previewUrl}
          size={size}
          className="transition-transform hover:scale-105"
        />
        
        {/* Upload overlay */}
        <div
          className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
        >
          {uploading ? (
            <Loader2 className="w-6 h-6 text-white animate-spin" />
          ) : (
            <Camera className="w-6 h-6 text-white" />
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleUploadClick}
          disabled={uploading}
          className="flex items-center gap-2 px-4 py-2 bg-[#1F56A3] text-white rounded-lg hover:bg-[#192B42] transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
        >
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" />
              {previewUrl ? 'Change' : 'Upload'}
            </>
          )}
        </button>

        {previewUrl && (
          <button
            type="button"
            onClick={handleRemove}
            disabled={uploading}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <X className="w-4 h-4" />
            )}
            Remove
          </button>
        )}
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png"
        onChange={handleFileSelect}
        disabled={uploading}
        className="hidden"
      />

      {/* Error message */}
      {error && (
        <p className="text-red-600 text-sm">{error}</p>
      )}

      {/* Helper text */}
      <p className="text-gray-500 text-xs text-center">
        JPG, JPEG, or PNG (max 5MB)
      </p>
    </div>
  );
}
