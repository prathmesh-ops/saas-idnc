"use client";

import { NotificationHandler } from "@/components/NotificationHandler";
import { ReactNode } from "react";
// import { BrandingProvider } from "../BrandingContext";

export default function AgentLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <NotificationHandler>
        {/* <BrandingProvider> */}
        {children}
        {/* </BrandingProvider> */}
      </NotificationHandler>
    </>
  );
}
