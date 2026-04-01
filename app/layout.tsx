import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "react-toastify/dist/ReactToastify.css";
import { ThemeProvider } from "@/components/theme-provider";
import { TenantProvider } from "@/app/tenant/TenantContext";
import { ReduxProvider } from "@/store/ReduxProvider";
import { AuthProvider } from "@/components/AuthProvider";
import { PermissionProvider } from "@/contexts/PermissionContext";
import { ToastContainer } from "react-toastify";
import { generateSuperAdminOrganization, generateWebSite } from "@/lib/jsonld";
import { NotificationHandler } from "@/components/NotificationHandler";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";

const inter = Inter({ 
  subsets: ["latin"], 
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SaaS IDNC - Multi-Tenant Platform",
  description: "Built with Next.js, TypeScript, Tailwind CSS, and Redux",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
  openGraph: {
    title: "SaaS IDNC - Multi-Tenant Platform",
    description: "Built with Next.js, TypeScript, Tailwind CSS, and Redux",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "SaaS IDNC Platform",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SaaS IDNC - Multi-Tenant Platform",
    description: "Built with Next.js, TypeScript, Tailwind CSS, and Redux",
    images: ["/logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Generate base JSON-LD schemas
  const organizationSchema = generateSuperAdminOrganization();
  const websiteSchema = generateWebSite(
    'SaaS IDNC - Multi-Tenant Platform',
    'https://idnc.onpointsoft.com',
    'Enterprise-grade multi-tenant Do Not Call (DNC) management platform for organizations',
    'https://idnc.onpointsoft.com/admin/organizations'
  );

  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteSchema),
          }}
        />
      </head>
      <body className="font-sans antialiased">
        <ReduxProvider>
          <TenantProvider>
            <ThemeProvider defaultTheme="light" storageKey="theme">
              <AuthProvider>
                <PermissionProvider>
                  <NotificationHandler>
                    <ServiceWorkerRegister />
                    {children}
                    <ToastContainer
                      position="top-right"
                      autoClose={3000}
                      hideProgressBar={false}
                      newestOnTop={false}
                      closeOnClick
                      rtl={false}
                      draggable
                      pauseOnHover
                      theme="light"
                    />
                  </NotificationHandler>
                </PermissionProvider>
              </AuthProvider>
            </ThemeProvider>
          </TenantProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}