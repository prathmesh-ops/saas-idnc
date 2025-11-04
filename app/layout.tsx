import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "react-toastify/dist/ReactToastify.css";
import { ThemeProvider } from "@/components/theme-provider";
import { TenantProvider } from "@/app/tenant/TenantContext";
import { ReduxProvider } from "@/store/ReduxProvider";
import { ToastContainer } from "react-toastify";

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
      
      <body className="font-sans antialiased">
        <ReduxProvider>
          <TenantProvider>
            <ThemeProvider defaultTheme="system" storageKey="theme">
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
          </TenantProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}