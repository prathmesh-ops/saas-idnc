"use client";

import React, { useState, useCallback, useRef } from 'react';
import Cropper, { Area, Point } from 'react-easy-crop';
import { X, Check, RotateCw, ZoomIn, ZoomOut, Upload, Image as ImageIcon, Trash2 } from 'lucide-react';
import profilePictureService, { validateProfilePicture } from '@/services/profilePictureService';

interface ProfilePictureCropperProps {
  onCropComplete: (croppedImageBlob: Blob) => void;
  onCancel: () => void;
  currentProfilePicture?: string | null;
  onRemove?: () => Promise<void>;
}

export function ProfilePictureCropper({ onCropComplete, onCancel, currentProfilePicture, onRemove }: ProfilePictureCropperProps) {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [imageSrc, setImageSrc] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onCropCompleteHandler = useCallback((croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 0.1, 3));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 0.1, 1));
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file
    const validation = validateProfilePicture(file);
    if (!validation.valid) {
      setError(validation.error || 'Invalid file');
      return;
    }

    setError(null);
    setSelectedFile(file);

    // Load image for cropping
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setImageSrc(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleBackToFileSelection = () => {
    setSelectedFile(null);
    setImageSrc('');
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setCroppedAreaPixels(null);
  };

  const handleRemoveClick = () => {
    setShowRemoveConfirm(true);
  };

  const handleRemoveConfirm = async () => {
    if (!onRemove) return;
    
    setIsRemoving(true);
    try {
      await onRemove();
      setShowRemoveConfirm(false);
    } catch (error) {
      console.error('Failed to remove profile picture:', error);
    } finally {
      setIsRemoving(false);
    }
  };

  const handleRemoveCancel = () => {
    setShowRemoveConfirm(false);
  };

  const createCroppedImage = useCallback(async () => {
    if (!croppedAreaPixels || !imageSrc) return;

    setIsProcessing(true);

    try {
      const image = await createImage(imageSrc);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        throw new Error('Failed to get canvas context');
      }

      const { width, height, x, y } = croppedAreaPixels;

      // Set canvas size to match the cropped area
      canvas.width = width;
      canvas.height = height;

      // Handle rotation
      if (rotation !== 0) {
        const rotatedCanvas = document.createElement('canvas');
        const rotatedCtx = rotatedCanvas.getContext('2d');
        
        if (!rotatedCtx) {
          throw new Error('Failed to get rotated canvas context');
        }

        // Calculate dimensions for rotated image
        const radians = (rotation * Math.PI) / 180;
        const sin = Math.abs(Math.sin(radians));
        const cos = Math.abs(Math.cos(radians));
        
        rotatedCanvas.width = image.width * cos + image.height * sin;
        rotatedCanvas.height = image.width * sin + image.height * cos;

        // Rotate and draw the image
        rotatedCtx.translate(rotatedCanvas.width / 2, rotatedCanvas.height / 2);
        rotatedCtx.rotate(radians);
        rotatedCtx.drawImage(image, -image.width / 2, -image.height / 2);

        // Draw the cropped area from the rotated image
        ctx.drawImage(
          rotatedCanvas,
          x - (rotatedCanvas.width - image.width) / 2,
          y - (rotatedCanvas.height - image.height) / 2,
          width,
          height,
          0,
          0,
          width,
          height
        );
      } else {
        ctx.drawImage(image, x, y, width, height, 0, 0, width, height);
      }

      // Convert to blob
      canvas.toBlob((blob) => {
        if (blob) {
          onCropComplete(blob);
        }
      }, 'image/jpeg', 0.95);
    } catch (error) {
      console.error('Error cropping image:', error);
    } finally {
      setIsProcessing(false);
    }
  }, [croppedAreaPixels, imageSrc, rotation, onCropComplete]);

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            {selectedFile ? 'Crop Profile Picture' : 'Upload Profile Picture'}
          </h2>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            disabled={isProcessing}
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {!selectedFile ? (
          /* File Selection View */
          <div className="flex-1 flex flex-col items-center justify-center p-8">
            {currentProfilePicture ? (
              /* Show current profile picture with remove option */
              <div className="relative mb-6">
                <img
                  src={currentProfilePicture}
                  alt="Current profile picture"
                  className="w-20 h-20 rounded-full object-cover"
                />
                <button
                  onClick={handleRemoveClick}
                  className="absolute bottom-0 right-0 bg-red-500 rounded-full p-2 shadow-lg cursor-pointer hover:bg-red-600 transition-colors"
                  disabled={isRemoving}
                >
                  {isRemoving ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4 text-white" />
                  )}
                </button>
              </div>
            ) : (
              /* Show placeholder */
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                <ImageIcon className="w-10 h-10 text-gray-400" />
              </div>
            )}
            
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {currentProfilePicture ? 'Change profile picture' : 'Choose a photo'}
            </h3>
            <p className="text-gray-500 text-sm text-center mb-6">
              JPG, JPEG, or PNG (max 5MB)
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png"
              onChange={handleFileSelect}
              className="hidden"
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-6 py-3 bg-[#1F56A3] text-white rounded-lg hover:bg-[#192B42] transition-colors"
            >
              <Upload className="w-5 h-5" />
              {currentProfilePicture ? 'Change Photo' : 'Select Photo'}
            </button>

            {error && (
              <p className="text-red-600 text-sm mt-4">{error}</p>
            )}
          </div>
        ) : (
          /* Cropper View */
          <>
            <div className="flex-1 bg-gray-900 relative min-h-[300px]">
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                rotation={rotation}
                aspect={1}
                cropShape="round"
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onRotationChange={setRotation}
                onCropComplete={onCropCompleteHandler}
                showGrid={false}
                style={{
                  containerStyle: {
                    width: '100%',
                    height: '100%',
                  },
                }}
              />
            </div>

            {/* Controls */}
            <div className="p-4 border-t border-gray-200 space-y-4">
              {/* Zoom Slider */}
              <div className="flex items-center gap-3">
                <ZoomOut className="w-5 h-5 text-gray-500" />
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.1}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#1F56A3]"
                  disabled={isProcessing}
                />
                <ZoomIn className="w-5 h-5 text-gray-500" />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  <button
                    onClick={handleBackToFileSelection}
                    disabled={isProcessing}
                    className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleRotate}
                    disabled={isProcessing}
                    className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
                  >
                    <RotateCw className="w-4 h-4" />
                    Rotate
                  </button>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={onCancel}
                    disabled={isProcessing}
                    className="px-6 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={createCroppedImage}
                    disabled={isProcessing}
                    className="flex items-center gap-2 px-6 py-2 bg-[#1F56A3] text-white rounded-lg hover:bg-[#192B42] transition-colors disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        Apply
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Remove Confirmation Dialog */}
      {showRemoveConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Remove Profile Picture</h3>
            <p className="text-gray-600 mb-6">Are you sure you want to remove your profile picture? This action cannot be undone.</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={handleRemoveCancel}
                disabled={isRemoving}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleRemoveConfirm}
                disabled={isRemoving}
                className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                {isRemoving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Removing...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    Remove
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Helper function to create an image from a URL
function createImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.src = url;
  });
}
