"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTenant } from "@/app/tenant/TenantContext";

export default function AgentIndexPage() {
  const router = useRouter();
  const { tenant } = useTenant();

  useEffect(() => {
    // Check if user needs terms acceptance
    const userAcceptedAllTerms = localStorage.getItem("user_accepted_all_terms");
    const pendingTermsCount = parseInt(localStorage.getItem("pending_terms_count") || "0", 10);
    
    console.log("Agent page check:", { 
      userAcceptedAllTerms, 
      pendingTermsCount, 
      condition1: userAcceptedAllTerms === "false",
      condition2: userAcceptedAllTerms !== "true" && pendingTermsCount > 0,
      shouldRedirect: userAcceptedAllTerms === "false" || (userAcceptedAllTerms !== "true" && pendingTermsCount > 0)
    });
    
    // If terms not accepted, redirect to terms acceptance
    if (userAcceptedAllTerms === "false" || (userAcceptedAllTerms !== "true" && pendingTermsCount > 0)) {
      console.log("Redirecting to terms acceptance");
      router.replace("/dnc/agent/terms-acceptance");
    } else {
      // Otherwise go to dashboard
      console.log("Redirecting to dashboard");
      router.replace("/dnc/agent/dashboard");
    }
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
