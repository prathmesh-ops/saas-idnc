import type { Metadata } from "next";
import { Inter } from "next/font/google";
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
        </AppProviders>
      </body>
    </html>
  );
}