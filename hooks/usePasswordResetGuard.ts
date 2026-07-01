import { useLayoutEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

const CHANGE_PASSWORD_ROUTE = "/dnc/change-password";

const ALLOWED_PATHS_WHILE_RESET_REQUIRED = [
  CHANGE_PASSWORD_ROUTE,
  "/dnc/login",
  "/dnc/forgot-password",
];

export function needsPasswordReset(): boolean {
  if (typeof window === "undefined") return false;

  const token = localStorage.getItem("access_token");
  const userStr = localStorage.getItem("user");
  if (!token || !userStr) return false;

  try {
    const user = JSON.parse(userStr);
    return user.reset_password_required === true;
  } catch {
    return false;
  }
}

function isAllowedPathWhileResetRequired(pathname: string): boolean {
  return ALLOWED_PATHS_WHILE_RESET_REQUIRED.some(
    (path) => pathname === path || pathname.startsWith(`${path}?`)
  );
}

/**
 * Guards routes so authenticated users with reset_password_required
 * can only access the change-password screen.
 */
export function usePasswordResetGuard() {
  const router = useRouter();
  const pathname = usePathname();
  const [isBlocked, setIsBlocked] = useState(() => {
    if (typeof window === "undefined") return false;
    return needsPasswordReset() && !isAllowedPathWhileResetRequired(pathname);
  });

  useLayoutEffect(() => {
    if (!needsPasswordReset()) {
      setIsBlocked(false);
      return;
    }

    if (isAllowedPathWhileResetRequired(pathname)) {
      setIsBlocked(false);
      return;
    }

    setIsBlocked(true);
    router.replace(CHANGE_PASSWORD_ROUTE);
  }, [pathname, router]);

  return { isBlocked };
}
