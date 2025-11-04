"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Users, Handshake, GitBranch } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { useBranding } from "./BrandingContext";
import Image from "next/image";

export default function DNCLandingPage() {
  const router = useRouter();
  const { branding, loading } = useBranding();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Navbar */}
      <nav className="bg-slate-900/50 backdrop-blur-sm border-b border-slate-700/50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2">
              {branding?.logoUrl ? (
                <Image 
                  src={branding.logoUrl} 
                  alt={branding.organizationName} 
                  width={32} 
                  height={32} 
                  className="rounded-lg"
                  unoptimized
                />
              ) : (
                <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-xl">□</span>
                </div>
              )}
              <span className="text-white text-xl font-semibold">{branding?.organizationName || "Product"}</span>
            </div>

            {/* Navigation */}
            <div className="hidden md:flex items-center gap-8">
              <Link href="#" className="text-gray-300 hover:text-white transition-colors">Home</Link>
              <Link href="#" className="text-gray-300 hover:text-white transition-colors">About</Link>
              <Link href="#" className="text-gray-300 hover:text-white transition-colors">Features</Link>
            </div>

            {/* CTA Button */}
            <div className="flex items-center gap-4">
              <ThemeToggle/>
              <Link href="/dnc/login" className="text-gray-300 hover:text-white transition-colors">
                <Button 
                  className="text-white font-semibold rounded-full px-6"
                  style={{ 
                    backgroundColor: branding?.primaryColor ,
                    borderColor: branding?.primaryColor 
                  }}
                >
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden text-white py-24">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-4xl mx-auto mb-16">
            <h1 className="text-5xl lg:text-6xl font-bold mb-6 leading-tight text-gray-100">
              {branding?.tagline || "A CRM dashboard for engineering teams"}
            </h1>
            <p className="text-lg text-gray-400 mb-8 max-w-2xl mx-auto">
              {branding?.description || "Lorem ipsum dolor sit amet consectetur. Gravida convallis orci ultrices non. Ultricies tempor at ut cursus mi. Aliquam amet amet vitae orci ac penatibus consectetur."}
            </p>
            <div className="flex items-center justify-center gap-4">
              <Button 
                className="text-white font-semibold rounded-full px-8 py-6 text-lg"
                style={{ 
                  backgroundColor: branding?.primaryColor || '#8b5cf6',
                  borderColor: branding?.primaryColor || '#8b5cf6'
                }}
              >
                Get a demo
              </Button>
              <Button variant="outline" className="border-gray-600 text-gray-300 hover:bg-slate-800 rounded-full px-8 py-6 text-lg">
                View pricing
              </Button>
            </div>
          </div>

          {/* Dashboard Preview */}
          <div className="max-w-3xl mx-auto">
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50 shadow-2xl">
              {/* Dashboard Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full"></div>
                  <div>
                    <h3 className="text-white font-semibold">Hello Sajeeb!</h3>
                    <p className="text-gray-400 text-sm">We hope you're having a great night</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-slate-700/50 px-4 py-2 rounded-lg">
                  <span className="text-gray-300 text-sm">Today</span>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-slate-700/30 rounded-xl p-4">
                  <div className="text-purple-400 text-sm mb-1">Total Revenue +5%</div>
                  <div className="text-white text-2xl font-bold">$59,158</div>
                </div>
                <div className="bg-slate-700/30 rounded-xl p-4">
                  <div className="text-purple-400 text-sm mb-1">Products +11%</div>
                  <div className="text-white text-2xl font-bold">2,984</div>
                </div>
                <div className="bg-slate-700/30 rounded-xl p-4">
                  <div className="text-cyan-400 text-sm mb-1">Conversations -3%</div>
                  <div className="text-white text-2xl font-bold">698</div>
                </div>
                <div className="bg-slate-700/30 rounded-xl p-4">
                  <div className="text-pink-400 text-sm mb-1">Feedbacks +11%</div>
                  <div className="text-white text-2xl font-bold">$658</div>
                </div>
              </div>

              {/* Chart Placeholder */}
              <div className="bg-slate-700/20 rounded-xl p-4 h-48 flex items-end justify-between gap-2">
                <div className="flex-1 h-full relative">
                  <svg className="w-full h-full" viewBox="0 0 400 150" preserveAspectRatio="none">
                    <path d="M 0 100 Q 50 80, 100 90 T 200 70 T 300 85 T 400 75" stroke="#8b5cf6" strokeWidth="3" fill="none" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-slate-900">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6 text-gray-100">
              Powerful features to help you <br />
              manage all your leads
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Apsum dolor sit amet consectetur. Aliquam elementum elementum in ultrices. Dui maecenas ut eros turpis ultrices metus morbi aliquet vel.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <FeatureCard
              icon={<Users className="h-12 w-12 text-purple-400" />}
              title="User information"
              description="Ipsum dolor sit amet consectetur adipiscing elit."
            />
            <FeatureCard
              icon={<Handshake className="h-12 w-12 text-purple-400" />}
              title="Deal tracking"
              description="Ipsum dolor sit amet consectetur adipiscing elit."
            />
            <FeatureCard
              icon={<GitBranch className="h-12 w-12 text-purple-400" />}
              title="Pipeline management"
              description="Ipsum dolor sit amet consectetur adipiscing elit."
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureItem({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-4">
      <div className="flex-shrink-0 mt-1">{icon}</div>
      <div>
        <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">{title}</h3>
        <p className="text-gray-600 dark:text-gray-300 text-sm">{description}</p>
      </div>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-8 hover:bg-slate-800/70 transition-all">
      <div className="mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-4 text-white">{title}</h3>
      <p className="text-gray-400 text-sm">{description}</p>
    </div>
  );
}
