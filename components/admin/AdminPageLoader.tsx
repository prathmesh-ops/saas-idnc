"use client";

import { LoadingSpinner } from "@/components/ui/loading-spinner";

interface AdminPageLoaderProps {
  message?: string;
}

export function AdminPageLoader({ message = "Loading..." }: AdminPageLoaderProps) {
  return (
    <div className="flex items-center justify-center min-h-[24rem]">
      <LoadingSpinner size="lg" message={message} />
    </div>
  );
}
