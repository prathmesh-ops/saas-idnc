import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../globals.css";
import "react-toastify/dist/ReactToastify.css";
import { ThemeProvider } from "@/components/theme-provider";
import { TenantProvider } from "@/app/tenant/TenantContext";
import { ReduxProvider } from "@/redux/ReduxProvider";
import { ToastContainer } from "react-toastify";
import { BrandingProvider } from "./BrandingContext";
import { RouteLoadingProvider } from "@/components/providers/route-loading-provider";
import { AuthProvider } from "@/components/providers/auth-provider";
import { SessionTimeoutHandler } from "@/components/providers/session-timeout-handler";
import { headers } from "next/headers";
import { 
  generateDNCOrganization, 
  generateWebSite, 
  generateDNCSoftwareApp 
} from "@/lib/jsonld";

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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Extract subdomain from headers
  const headersList = headers();
  const host = headersList.get('host') || '';
  const subdomain = host.split('.')[0] || 'dnc';
  
  // Generate DNC-specific JSON-LD schemas
  const organizationSchema = generateDNCOrganization(subdomain);
  const websiteSchema = generateWebSite(
    'DNC Shield - Do Not Call Management',
    `https://${subdomain}.onpointsoft.com`,
    'Comprehensive DNC (Do Not Call) management and compliance solution',
    `https://${subdomain}.onpointsoft.com/verify`
  );
  const softwareAppSchema = generateDNCSoftwareApp(subdomain);

  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <head>
        {/* DNC-specific favicon */}
        <link rel="icon" href="/dnc-favicon.ico" />
        <link rel="shortcut icon" href="/dnc-favicon.ico" />
        <link rel="apple-touch-icon" href="/dnc-favicon.ico" />
        
        {/* Additional meta tags for DNC */}
        <meta name="application-name" content="DNC Shield" />
        <meta name="theme-color" content="#8b5cf6" />
        
        {/* Preconnect to external domains */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        
        {/* Font Awesome */}
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
        
        {/* JSON-LD Structured Data */}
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(softwareAppSchema),
          }}
        />
      </head>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ReduxProvider>
          <TenantProvider>
            <BrandingProvider>
              <ThemeProvider 
                defaultTheme="light"
                storageKey="dnc-theme"
              >
                <AuthProvider>
                  <SessionTimeoutHandler />
                  <RouteLoadingProvider>
                    {children}
                  </RouteLoadingProvider>
                </AuthProvider>
                <ToastContainer
                  position="top-right"
                  autoClose={5000}
                  hideProgressBar={false}
                  newestOnTop={false}
                  closeOnClick
                  rtl={false}
                  draggable
                  pauseOnHover
                  theme="dark"
                />
              </ThemeProvider>
            </BrandingProvider>
          </TenantProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
