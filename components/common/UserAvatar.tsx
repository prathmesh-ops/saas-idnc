import React from 'react';

interface UserAvatarProps {
  firstName?: string;
  lastName?: string;
  profilePicture?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses = {
  sm: 'w-6 h-6 text-xs',
  md: 'w-8 h-8 text-xs',
  lg: 'w-9 h-9 text-sm',
  xl: 'w-24 h-24 text-5xl',
};

export function UserAvatar({
  firstName,
  lastName,
  profilePicture,
  size = 'md',
  className = '',
}: UserAvatarProps) {
  const initials = `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
  const sizeClass = sizeClasses[size];

  if (profilePicture) {
    return (
      <img
        src={profilePicture}
        alt={`${firstName} ${lastName}`}
        className={`${sizeClass} rounded-full object-cover ${className}`}
        onError={(e) => {
          // Fallback to initials if image fails to load
          e.currentTarget.style.display = 'none';
          e.currentTarget.nextElementSibling?.classList.remove('hidden');
        }}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-full flex items-center justify-center text-white font-medium ${className}`}
    >
      {initials || '?'}
    </div>
  );
}
