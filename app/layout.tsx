import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { TenantProvider } from "@/app/tenant/TenantContext";
import { ReduxProvider } from "@/store/ReduxProvider";

const inter = Inter({ 
  subsets: ["latin"], 
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SaaS IDNC - Multi-Tenant Platform",
  description: "Built with Next.js, TypeScript, Tailwind CSS, and Redux",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      
      <body className="font-sans antialiased">
        <ReduxProvider>
          <TenantProvider>
            <ThemeProvider defaultTheme="system" storageKey="theme">
              {children}
            </ThemeProvider>
          </TenantProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}