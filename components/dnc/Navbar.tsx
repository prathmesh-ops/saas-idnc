import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Menu, ArrowRight } from "lucide-react";
import Image from "next/image";
import { useBranding } from "@/app/dnc/BrandingContext";
import { Shield } from "lucide-react";

export function DNCNavbar() {
  const { branding } = useBranding();

  return (
    <nav className="border-b border-slate-800">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <Link href="/dnc" className="flex items-center gap-3">
              {branding?.logoUrl ? (
                <Image 
                  src={branding.logoUrl} 
                  alt={branding.organizationName} 
                  width={40} 
                  height={40} 
                  className="rounded-lg"
                  unoptimized
                />
              ) : (
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: branding?.primaryColor || '#8b5cf6' }}>
                  <Shield className="h-6 w-6 text-white" />
                </div>
              )}
              <span className="text-white text-xl font-bold">{branding?.organizationName || "DNC Shield"}</span>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button className="text-gray-400 hover:text-white">
              <Menu className="h-6 w-6" />
            </button>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/dnc" className="text-gray-400 hover:text-white transition-colors font-medium">Home</Link>
            <Link href="/dnc#features" className="text-gray-400 hover:text-white transition-colors font-medium">Features</Link>
            <Link href="/dnc#pricing" className="text-gray-400 hover:text-white transition-colors font-medium">Pricing</Link>
            <Link href="/dnc/contact" className="text-gray-400 hover:text-white transition-colors font-medium">Contact</Link>
          </div>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <Link href="/dnc/login" className="text-gray-300 hover:text-white transition-colors">
              <Button variant="ghost" className="font-medium">
                Sign In
              </Button>
            </Link>
            <Link href="/dnc/register" className="text-white">
              <Button 
                className="font-medium rounded-full px-6"
                style={{ 
                  backgroundColor: branding?.primaryColor || '#8b5cf6',
                  borderColor: branding?.primaryColor || '#8b5cf6'
                }}
              >
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
