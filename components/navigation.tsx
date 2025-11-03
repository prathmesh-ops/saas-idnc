"use client";

import { Shield } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTenant } from "@/app/tenant/TenantContext";

export default function Navigation() {
  const router = useRouter();
  const { tenant } = useTenant();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => router.push("/dnc")}>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary to-accent rounded-xl blur-sm opacity-50"></div>
              <div className="relative p-2 bg-gradient-to-br from-primary to-accent rounded-xl shadow-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                {tenant?.name || "DNC Shield Pro"}
              </h1>
              <p className="text-xs text-muted-foreground">IDNC Registry</p>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-6">
            <button
              onClick={() => router.push("/dnc#features")}
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              Features
            </button>
            <button
              onClick={() => router.push("/dnc#how-it-works")}
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              How It Works
            </button>
            <button
              onClick={() => router.push("/dnc#contact")}
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              Contact
            </button>
          </div>

          {/* Auth Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/login")}
              className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={() => router.push("/login")}
              className="bg-primary text-primary-foreground px-6 py-2 rounded-full text-sm font-semibold hover:opacity-90 transition-opacity shadow-md"
            >
              Get Started
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
