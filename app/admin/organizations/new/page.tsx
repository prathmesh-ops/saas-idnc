"use client";

import { Suspense } from "react";
import { WizardContainer } from "@/components/organizations/wizard/WizardContainer";

export default function NewOrganizationPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    }>
      <WizardContainer />
    </Suspense>
  );
}
