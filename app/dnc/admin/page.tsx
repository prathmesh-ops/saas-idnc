"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTenant } from "@/app/tenant/TenantContext";

export default function AdminIndexPage() {
  const router = useRouter();
  const { tenant } = useTenant();

  useEffect(() => {
    // Admin goes directly to dashboard (no terms acceptance for admin)
    router.replace("/dnc/admin/dashboard");
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Redirecting...</p>
      </div>
    </div>
  );
}
