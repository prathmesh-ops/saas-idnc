"use client";

import { ReactNode } from "react";
// import { BrandingProvider } from "../BrandingContext";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
    {/* <BrandingProvider> */}
      {children}
    {/* </BrandingProvider> */}
    </>
  );
}
