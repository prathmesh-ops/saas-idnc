"use client";

import { ReactNode } from "react";
// import { BrandingProvider } from "../BrandingContext";

export default function AgentLayout({ children }: { children: ReactNode }) {
  return (
    <>
    {/* <BrandingProvider> */}
      {children}
    {/* </BrandingProvider> */}
    </>
  );
}
