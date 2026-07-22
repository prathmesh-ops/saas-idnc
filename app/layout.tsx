import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import "react-toastify/dist/ReactToastify.css";
import { AppProviders } from "@/components/AppProviders";
import dynamic from "next/dynamic";

// Lazy load WebVitals to not block initial render
const WebVitals = dynamic(() => import("@/components/WebVitals").then(mod => ({ default: mod.WebVitals })), { ssr: false });

// Lazy load ToastContainer to not block initial render
const ToastContainer = dynamic(() => import("react-toastify").then(mod => ({ default: mod.ToastContainer })), { ssr: false });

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
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <head>
        {/* Defer JSON-LD schema loading */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "name": "SaaS IDNC",
              "description": "Enterprise-grade multi-tenant Do Not Call (DNC) management platform"
            }),
          }}
        />
      </head>
      <body className="font-sans antialiased">
        <WebVitals />
        <AppProviders>
          <Suspense fallback={
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 flex items-center justify-center relative overflow-hidden">
              {/* Animated background pattern */}
              <div className="absolute inset-0 opacity-5">
                <div className="absolute inset-0" style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%231F56A3' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
                }} />
              </div>
              
              {/* Decorative circles */}
              <div className="absolute top-20 left-20 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
              <div className="absolute bottom-20 right-20 w-40 h-40 bg-amber-400/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
              
              <div className="relative z-10 text-center">
                {/* Shield icon with pulse */}
                <div className="relative inline-block mb-6">
                  <div className="absolute inset-0 bg-blue-500/20 rounded-full animate-ping" />
                  <div className="relative w-20 h-20 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center shadow-2xl">
                    <svg className="w-10 h-10 text-white animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                </div>
                
                {/* Brand name */}
                <h1 className="text-2xl font-bold text-gray-900 mb-2">West USA Realty</h1>
                <p className="text-gray-600 text-sm mb-6">Loading your secure compliance workspace...</p>
                
                {/* Progress bar */}
                <div className="w-64 h-1.5 bg-gray-200 rounded-full overflow-hidden mx-auto">
                  <div className="h-full bg-gradient-to-r from-blue-600 to-amber-500 rounded-full animate-pulse" style={{ width: '60%' }} />
                </div>
              </div>
            </div>
          }>
            {children}
          </Suspense>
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
        </AppProviders>
      </body>
    </html>
  );
}