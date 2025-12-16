import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Menu, ArrowRight } from "lucide-react";
import { useBranding } from "@/app/dnc/BrandingContext";
import { WestUSALogo } from "@/components/ui/WestUSALogo";

export function DNCNavbar() {
  const { branding } = useBranding();

  return (
    <nav className="border-b border-[#1F56A3]/30 bg-[#192B42]">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <Link href="/dnc" className="flex items-center gap-3">
              <WestUSALogo size="lg" variant="dark" />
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
            <Link href="/dnc" className="text-[#7A7B7B] hover:text-white transition-colors font-medium">Home</Link>
            <Link href="/dnc#features" className="text-[#7A7B7B] hover:text-white transition-colors font-medium">Features</Link>
            <Link href="/dnc#pricing" className="text-[#7A7B7B] hover:text-white transition-colors font-medium">Pricing</Link>
            <Link href="/dnc/contact" className="text-[#7A7B7B] hover:text-white transition-colors font-medium">Contact</Link>
          </div>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <Link href="/dnc/login" className="text-[#7A7B7B] hover:text-white transition-colors">
              <Button variant="ghost" className="font-medium text-[#7A7B7B] hover:text-white">
                Sign In
              </Button>
            </Link>
            <Link href="/dnc/register" className="text-white">
              <Button 
                className="font-medium rounded-full px-6 bg-[#1F56A3] hover:bg-[#1F56A3]/80 border-[#1F56A3]"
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
