import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../globals.css";
import "react-toastify/dist/ReactToastify.css";
import { ThemeProvider } from "@/components/theme-provider";
import { TenantProvider } from "@/app/tenant/TenantContext";
import { ReduxProvider } from "@/store/ReduxProvider";
import { ToastContainer } from "react-toastify";
import { BrandingProvider } from "./BrandingContext";

const inter = Inter({ 
  subsets: ["latin"], 
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DNC Shield - Do Not Call Management",
  description: "Comprehensive DNC (Do Not Call) management and compliance solution. Verify numbers, manage lists, and stay compliant.",
  icons: {
    icon: "/dnc-favicon.ico",
    shortcut: "/dnc-favicon.ico",
    apple: "/dnc-favicon.ico",
  },
  openGraph: {
    title: "DNC Shield - Do Not Call Management",
    description: "Comprehensive DNC (Do Not Call) management and compliance solution. Verify numbers, manage lists, and stay compliant.",
    images: [
      {
        url: "/dnc-logo.png",
        width: 1200,
        height: 630,
        alt: "DNC Shield Platform",
      },
    ],
    type: "website",
    siteName: "DNC Shield",
  },
  twitter: {
    card: "summary_large_image",
    title: "DNC Shield - Do Not Call Management",
    description: "Comprehensive DNC (Do Not Call) management and compliance solution. Verify numbers, manage lists, and stay compliant.",
    images: ["/dnc-logo.png"],
  },
  keywords: ["DNC", "Do Not Call", "TCPA Compliance", "Call Compliance", "Phone Verification", "DNC List Management"],
  authors: [{ name: "DNC Shield" }],
  creator: "DNC Shield",
  publisher: "DNC Shield",
  robots: {
    index: true,
    follow: true,
  },
};

export default function DNCLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <head>
        {/* DNC-specific favicon */}
        <link rel="icon" href="/dnc-favicon.ico" />
        <link rel="shortcut icon" href="/dnc-favicon.ico" />
        <link rel="apple-touch-icon" href="/dnc-favicon.ico" />
        
        {/* Additional meta tags for DNC */}
        <meta name="application-name" content="DNC Shield" />
        <meta name="theme-color" content="#FF5722" />
      </head>
      <body className="font-sans antialiased">
        <ReduxProvider>
          <TenantProvider>
            <BrandingProvider>
              <ThemeProvider defaultTheme="system" storageKey="dnc-theme">
                {children}
                <ToastContainer
                  position="top-right"
                  autoClose={3000}
                  hideProgressBar={false}
                  newestOnTop={false}
                  closeOnClick
                  rtl={false}
                  pauseOnFocusLoss
                  draggable
                  pauseOnHover
                  theme="light"
                />
              </ThemeProvider>
            </BrandingProvider>
          </TenantProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
