import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../globals.css";
import "react-toastify/dist/ReactToastify.css";
import { ThemeProvider } from "@/components/theme-provider";
import { TenantProvider } from "@/app/tenant/TenantContext";
import { ReduxProvider } from "@/redux/ReduxProvider";
import { ToastContainer } from "react-toastify";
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
  title: "WestUSA DNC Shield - Do Not Call Compliance Management",
  description: "WestUSA's comprehensive DNC (Do Not Call) management and compliance solution. Verify phone numbers, manage DNC lists, and maintain TCPA compliance for WestUSA operations.",
  icons: {
    icon: "https://westusa.com/wp-content/uploads/2022/03/cropped-favicon_westusa-32x32.jpg",
    shortcut: "https://westusa.com/wp-content/uploads/2022/03/cropped-favicon_westusa-32x32.jpg",
    apple: "https://westusa.com/wp-content/uploads/2022/03/cropped-favicon_westusa-180x180.jpg",
  },
  openGraph: {
    title: "WestUSA DNC Shield - Do Not Call Compliance Management",
    description: "WestUSA's comprehensive DNC (Do Not Call) management and compliance solution. Verify phone numbers, manage DNC lists, and maintain TCPA compliance for WestUSA operations.",
    images: [
      {
        url: "/dnc-logo.png",
        width: 1200,
        height: 630,
        alt: "WestUSA DNC Shield Platform",
      },
    ],
    type: "website",
    siteName: "WestUSA DNC Shield",
  },
  twitter: {
    card: "summary_large_image",
    title: "WestUSA DNC Shield - Do Not Call Compliance Management",
    description: "WestUSA's comprehensive DNC (Do Not Call) management and compliance solution. Verify phone numbers, manage DNC lists, and maintain TCPA compliance for WestUSA operations.",
    images: ["/dnc-logo.png"],
  },
  keywords: ["WestUSA DNC", "WestUSA Do Not Call", "TCPA Compliance", "Call Compliance", "Phone Verification", "DNC List Management", "WestUSA Compliance", "WestUSA TCPA"],
  authors: [{ name: "WestUSA" }],
  creator: "WestUSA",
  publisher: "WestUSA",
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
    'WestUSA DNC Shield - Do Not Call Compliance Management',
    `https://${subdomain}.onpointsoft.com`,
    'WestUSA\'s comprehensive DNC (Do Not Call) management and compliance solution. Verify phone numbers, manage DNC lists, and maintain TCPA compliance for WestUSA operations.',
    `https://${subdomain}.onpointsoft.com/verify`
  );
  const softwareAppSchema = generateDNCSoftwareApp(subdomain);

  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <head>
        {/* WestUSA-specific favicon */}
        <link rel="icon" href="https://westusa.com/wp-content/uploads/2022/03/cropped-favicon_westusa-32x32.jpg" sizes="32x32" />
        <link rel="icon" href="https://westusa.com/wp-content/uploads/2022/03/cropped-favicon_westusa-192x192.jpg" sizes="192x192" />
        <link rel="apple-touch-icon" href="https://westusa.com/wp-content/uploads/2022/03/cropped-favicon_westusa-180x180.jpg" />
        
        {/* Additional meta tags for DNC */}
        <meta name="application-name" content="WestUSA DNC Shield" />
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
            {/* <BrandingProvider> */}
              <ThemeProvider 
                defaultTheme="light"
                storageKey="dnc-theme"
              >
                <AuthProvider>
                    {children}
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
            {/* </BrandingProvider> */}
          </TenantProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
