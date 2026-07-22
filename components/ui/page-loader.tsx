"use client";

import { LoadingSpinner } from "./loading-spinner";

interface PageLoaderProps {
  message?: string;
  fullScreen?: boolean;
}

export function PageLoader({ 
  message = "Loading...", 
  fullScreen = true 
}: PageLoaderProps) {
  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="bg-card rounded-2xl shadow-2xl p-8 border">
          <LoadingSpinner size="xl" message={message} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-[400px] w-full">
      <LoadingSpinner size="lg" message={message} />
    </div>
  );
}
