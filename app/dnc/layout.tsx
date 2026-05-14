import type { Metadata } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { QueryProvider } from "@/components/QueryProvider";
import { headers } from "next/headers";
import { 
  generateDNCOrganization, 
  generateWebSite, 
  generateDNCSoftwareApp 
} from "@/lib/jsonld";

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

export default function DNCLayout({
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
    <ThemeProvider 
      defaultTheme="light"
      storageKey="dnc-theme"
    >
      <QueryProvider>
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
        
        {children}
      </QueryProvider>
    </ThemeProvider>
  );
}

