"use client";

import { ReactNode } from "react";
import { usePasswordResetGuard } from "@/hooks/usePasswordResetGuard";
import { PageLoader } from "@/components/ui/page-loader";

interface PasswordResetGuardProps {
  children: ReactNode;
}

export function PasswordResetGuard({ children }: PasswordResetGuardProps) {
  const { isBlocked } = usePasswordResetGuard();

  if (isBlocked) {
    return <PageLoader message="Redirecting to change password..." />;
  }

  return <>{children}</>;
}
