"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { TrendingUp, BarChart3, Users, Shield, Check, ArrowRight, Menu, Star, Zap, Lock, Globe, Search, FileCheck } from "lucide-react";
import Link from "next/link";
import { useBranding } from "./BrandingContext";
import Image from "next/image";
import { PageLoader } from "@/components/ui/page-loader";
import { useEffect } from "react";

export default function DNCLandingPage() {
  const router = useRouter();
  const { branding, loading } = useBranding();

  // Redirect authenticated users to dashboard
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    const user = localStorage.getItem("user");
    if (token && user) {
      try {
        const userData = JSON.parse(user);
        const userRole = userData.role_code;
        
        if (userRole === "organization_admin" || userRole === "admin") {
          router.push("/dnc/admin/dashboard");
        } else if (userRole === "agent") {
          router.push("/dnc/verify");
        } else {
          router.push("/dnc/admin/dashboard");
        }
      } catch (error) {
        console.error("Error parsing user data:", error);
      }
    }
  }, [router]);

  if (loading) {
    return <PageLoader message="Loading..." />;
  }

  const primaryColor = branding?.primaryColor || '#6366f1';
  const secondaryColor = branding?.secondaryColor || '#8b5cf6';

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2">
              {branding?.logoUrl && typeof branding.logoUrl === 'string' ? (
                <Image 
                  src={branding.logoUrl} 
                  alt={branding.organizationName || "Logo"} 
                  width={40} 
                  height={40} 
                  unoptimized
                  className="rounded-lg w-[170px] h-auto"
                />
              ) : (
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: primaryColor }}>
                  <Shield className="h-6 w-6 text-white" />
                </div>
              )}
            </div>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex md:hidden items-center gap-8">
              <Link href="#features" className="text-gray-600 hover:text-gray-900 transition-colors text-sm font-medium">Features</Link>
              <button onClick={() => document.getElementById('compliance')?.scrollIntoView({ behavior: 'smooth' })} className="text-gray-600 hover:text-gray-900 transition-colors text-sm font-medium">Compliance</button>
              <button onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })} className="text-gray-600 hover:text-gray-900 transition-colors text-sm font-medium">Solutions</button>
              {/* <Link href="#pricing" className="text-gray-600 hover:text-gray-900 transition-colors text-sm font-medium">Pricing</Link> */}
            </div>

            {/* CTA Buttons */}
            <div className="hidden md:flex items-center gap-4">
              <Link href="/dnc/login">
                <Button variant="ghost" className="font-medium text-gray-700 hover:text-gray-900">
                  Sign In
                </Button>
              </Link>
              <Link href="/dnc/register">
                <Button 
                  className="font-medium rounded-lg px-6 text-white"
                  style={{ backgroundColor: primaryColor }}
                >
                  Get Started
                </Button>
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button className="text-gray-600 hover:text-gray-900">
                <Menu className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16 md:pt-32 md:pb-24">
        {/* Background decorative elements */}
        <div className="absolute top-20 right-0 w-96 h-96 bg-purple-100 rounded-full blur-3xl opacity-30"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-30"></div>
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Column - Content */}
            <div>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 leading-tight">
                DNC Compliance Made Simple,
              </h1>
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6" style={{ color: primaryColor }}>
                Protect Your Business from Non-Compliant Calls
              </h2>
              <p className="text-gray-600 text-lg mb-8 max-w-xl">
                IDNC is your all-in-one compliance and verification platform ensuring your agents follow Do Not Call regulations while protecting you from TCPA penalties.
              </p>
              <p className="text-gray-500 mb-8">
                Verify numbers instantly, manage internal DNC registries, and stay compliant with U.S. telecommunication laws.
              </p>
              
              {/* Email Signup */}
              {/* <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-6 py-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-900"
                />
                <Button 
                  className="px-8 py-4 rounded-lg text-white font-semibold text-base"
                  style={{ backgroundColor: primaryColor }}
                >
                  Get Demo
                </Button>
              </div> */}

              {/* Features */}
              {/* <div className="flex flex-wrap gap-6 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Check className="h-5 w-5" style={{ color: primaryColor }} />
                  <span>TCPA Compliant</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-5 w-5" style={{ color: primaryColor }} />
                  <span>Real-Time Verification</span>
                </div>
              </div> */}
            </div>

            {/* Right Column - Dashboard Preview */}
            <div className="relative">
              {/* Floating Cards */}
              <div className="relative">
                {/* Main Dashboard Card */}
                <div className="bg-white rounded-2xl shadow-2xl p-6 border border-gray-100">
                  {/* Stats Cards */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    {/* Card 1 */}
                    <div className="bg-gradient-to-br from-purple-50 to-white rounded-xl p-4 border border-purple-100">
                      <div className="flex items-start justify-between mb-2">
                        <div className="text-xs text-gray-500 font-medium">Verified Numbers</div>
                        <TrendingUp className="h-4 w-4 text-green-500" />
                      </div>
                      <div className="text-2xl font-bold text-gray-900 mb-1">2.5K</div>
                      <div className="text-xs text-green-500">+12.5%</div>
                    </div>

                    {/* Card 2 */}
                    <div className="bg-gradient-to-br from-blue-50 to-white rounded-xl p-4 border border-blue-100">
                      <div className="flex items-start justify-between mb-2">
                        <div className="text-xs text-gray-500 font-medium">Organizations</div>
                        <BarChart3 className="h-4 w-4 text-blue-500" />
                      </div>
                      <div className="text-2xl font-bold text-gray-900 mb-1">189</div>
                      <div className="text-xs text-blue-500">+8.2%</div>
                    </div>

                    {/* Card 3 */}
                    <div className="bg-gradient-to-br from-orange-50 to-white rounded-xl p-4 border border-orange-100">
                      <div className="flex items-start justify-between mb-2">
                        <div className="text-xs text-gray-500 font-medium">Compliance Rate</div>
                        <Zap className="h-4 w-4 text-orange-500" />
                      </div>
                      <div className="text-2xl font-bold text-gray-900 mb-1">98%</div>
                      <div className="text-xs text-orange-500">+15.3%</div>
                    </div>

                    {/* Card 4 */}
                    <div className="bg-gradient-to-br from-green-50 to-white rounded-xl p-4 border border-green-100">
                      <div className="flex items-start justify-between mb-2">
                        <div className="text-xs text-gray-500 font-medium">Active Agents</div>
                        <Users className="h-4 w-4 text-green-500" />
                      </div>
                      <div className="text-2xl font-bold text-gray-900 mb-1">1.2K</div>
                      <div className="text-xs text-green-500">+9.1%</div>
                    </div>
                  </div>

                  {/* Chart Area */}
                  <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-4 border border-gray-100 h-40 flex items-end justify-between gap-2">
                    {[40, 70, 45, 80, 60, 90, 55, 75].map((height, i) => (
                      <div key={i} className="flex-1 bg-gradient-to-t from-purple-500 to-purple-300 rounded-t" style={{ height: `${height}%` }}></div>
                    ))}
                  </div>
                </div>

                {/* Floating Elements */}
                <div className="absolute -top-6 -right-6 bg-white rounded-xl shadow-lg p-4 border border-gray-100 transform rotate-6">
                  <div className="text-xs text-gray-500 mb-1">Real-Time Verification</div>
                  <div className="text-sm font-semibold text-gray-900">Instant DNC check against</div>
                  <div className="text-xs text-gray-400 mt-2">internal registries and TCPA rules.</div>
                  <div className="text-xs text-gray-400">Preventing costly compliance violations.</div>
                </div>

                <div className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-lg p-4 border border-gray-100 transform -rotate-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-400"></div>
                    <div>
                      <div className="text-sm font-semibold text-gray-900">Sarah Johnson</div>
                      <div className="text-xs text-gray-500">Verified Agent</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* Features Section with Curved Line */}
      {/* <section className="py-20 bg-gradient-to-br from-purple-50 via-blue-50 to-white relative overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="mb-16 max-w-2xl">
            <span className="inline-block px-4 py-1 text-xs font-semibold rounded-full mb-4" style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', color: primaryColor }}>
              COMPREHENSIVE COMPLIANCE SOLUTION
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Automated compliance with multi-level management
            </h2>
            <p className="text-gray-600 text-lg mb-8">
              Protect your organization from TCPA penalties with real-time number verification, internal DNC registry management, and comprehensive agent activity tracking.
            </p>
            <Button 
              className="px-8 py-6 rounded-full text-white font-semibold"
              style={{ backgroundColor: primaryColor }}
            >
              Get Started
            </Button>
          </div>

       
          <div className="relative h-96 mt-20">
           
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1200 400" preserveAspectRatio="none">
              <path
                d="M 0 200 Q 200 100, 400 150 T 800 100 T 1200 150"
                fill="none"
                stroke={primaryColor}
                strokeWidth="3"
                opacity="0.6"
              />
            </svg>

           
            <div className="absolute top-32 left-[15%] transform -translate-x-1/2">
              <div className="w-12 h-12 rounded-full border-4 border-white shadow-lg flex items-center justify-center" style={{ backgroundColor: primaryColor }}>
                <div className="w-3 h-3 rounded-full bg-white"></div>
              </div>
            </div>

            <div className="absolute top-12 left-[35%] transform -translate-x-1/2">
              <div className="bg-white rounded-xl shadow-xl p-6 w-72 border border-gray-100">
                <h3 className="font-bold text-gray-900 mb-2">Internal DNC Repository</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Build and maintain organization-level registry of flagged numbers with bulk upload capabilities.
                </p>
                <p className="text-xs text-gray-500">
                  Comprehensive tracking with activity logs and compliance history.
                </p>
              </div>
            </div>

            <div className="absolute top-20 left-[55%] transform -translate-x-1/2">
              <div className="w-12 h-12 rounded-full border-4 border-white shadow-lg flex items-center justify-center bg-gray-200">
                <div className="w-3 h-3 rounded-full bg-gray-400"></div>
              </div>
            </div>

            <div className="absolute top-4 right-[20%] transform translate-x-1/2">
              <div className="bg-white rounded-xl shadow-xl p-6 w-72 border border-gray-100">
                <h3 className="font-bold text-gray-900 mb-2">Multi-Level Management</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Super Admin, Organization Admin, and Agent levels with complete visibility and control over compliance operations.
                </p>
                <p className="text-xs text-gray-500">
                  Scalable SaaS architecture for multiple organizations.
                </p>
              </div>
            </div>

            <div className="absolute top-16 right-[5%]">
              <div className="w-12 h-12 rounded-full border-4 border-white shadow-lg flex items-center justify-center bg-gray-200">
                <div className="w-3 h-3 rounded-full bg-gray-400"></div>
              </div>
            </div>
          </div>
        </div>
      </section> */}
<section id="features" className="py-14 md:py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 md:mb-4 text-foreground">Enterprise Features</h2>
            <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
              Comprehensive tools designed for compliance professionals
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3 md:gap-6">
            <div className="group bg-card p-8 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-border hover:border-primary/50 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="relative z-10">
                <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-md">
                  <Shield className="w-7 h-7 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-foreground">TCPA Compliance</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Stay compliant with TCPA regulations and manage your internal DNC registry with automated validation and audit trails.
                </p>
              </div>
            </div>
            
            <div className="group bg-card p-8 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-border hover:border-primary/50 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="relative z-10">
                <div className="w-14 h-14 bg-green-200 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-md">
                  <FileCheck className="w-7 h-7 text-green-700" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-foreground">Bulk Registration</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Efficiently register multiple phone numbers to the Internal DNC registry with CSV upload and instant validation.
                </p>
              </div>
            </div>
            
            <div className="group bg-card p-8 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-border hover:border-primary/50 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="relative z-10">
                <div className="w-14 h-14 bg-blue-200 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-md">
                  <Search className="w-7 h-7 text-blue-700" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-foreground">Dual Verification</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Search both IDNC and National DNC registries simultaneously with detailed results and compliance history.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compliance Section */}
      <section id="compliance" className="py-14 md:py-20 px-4 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 md:mb-4 text-foreground">TCPA Compliance & Protection</h2>
            <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
              Stay protected from costly TCPA violations with our comprehensive compliance tools
            </p>
          </div>
          
          <div className="flex justify-center gap-8">
          

            <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
              <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mb-6">
                <Lock className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-foreground">Our Protection</h3>
              <ul className="space-y-4 text-muted-foreground">
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Real-time DNC verification before calls</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Internal + National DNC registry checks</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Complete audit trail and compliance reports</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Automated agent compliance enforcement</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-14 md:py-20 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10 md:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 md:mb-4 text-foreground">Simple Three-Step Process</h2>
            <p className="text-base md:text-lg text-muted-foreground">Get started in minutes with our streamlined workflow</p>
          </div>

          <div className="relative">
            {/* Curved dashed arrow connecting the three tiles */}
            <div className="pointer-events-none absolute left-0 right-0 -top-20 h-28 md:h-32 lg:h-36 hidden sm:block overflow-visible z-0">
              <svg
                viewBox="0 0 1200 180"
                className="w-full h-full"
                preserveAspectRatio="xMidYMid meet"
              >
                <defs>
                  <marker
                    id="arrowHead1"
                    markerWidth="8"
                    markerHeight="8"
                    refX="6"
                    refY="4"
                    orient="auto"
                  >
                    <polygon points="0 0, 8 4, 0 8" fill="#1f2937" />
                  </marker>
                  <marker
                    id="arrowHead2"
                    markerWidth="8"
                    markerHeight="8"
                    refX="6"
                    refY="4"
                    orient="auto"
                  >
                    <polygon points="0 0, 8 4, 0 8" fill="#1f2937" />
                  </marker>
                </defs>
                {/* First arrow: Step 1 to Step 2 - curves upward then down */}
                <path
                  d="M 230 140 Q 360 50, 490 120"
                  stroke="#1f2937"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                  fill="none"
                  strokeLinecap="round"
                  markerEnd="url(#arrowHead1)"
                />
                {/* Second arrow: Step 2 to Step 3 - curves upward then down */}
                <path
                  d="M 710 120 Q 840 50, 970 140"
                  stroke="#1f2937"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                  fill="none"
                  strokeLinecap="round"
                  markerEnd="url(#arrowHead2)"
                />
              </svg>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 md:gap-12 lg:gap-16 items-start relative z-10">
              {/* Step 1 */}
              <div className="group flex flex-col items-center text-center transition-all duration-300">
                <div className="mb-5 flex items-center justify-center">
                  <div className="relative rounded-3xl bg-white shadow-sm border border-gray-100 px-6 py-6 flex items-center justify-center transition-all duration-300 group-hover:shadow-lg group-hover:border-amber-300 group-hover:-translate-y-1">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-amber-400 flex items-center justify-center transition-all duration-300 group-hover:bg-amber-500 group-hover:scale-110">
                      <FileCheck className="w-6 h-6 sm:w-7 sm:h-7 text-white" strokeWidth={2.5} />
                    </div>
                  </div>
                </div>
                <h3 className="text-base sm:text-lg font-semibold mb-2.5 text-amber-500 transition-colors duration-300 group-hover:text-amber-600">
                  Register Your Account
                </h3>
                <p className="text-[11px] sm:text-xs md:text-sm leading-relaxed text-gray-500 max-w-xs transition-colors duration-300 group-hover:text-gray-700">
                  Create your secure account using your organization email address and complete the required TCPA acknowledgment to ensure compliance.
                </p>
              </div>

              {/* Step 2 */}
              <div className="group flex flex-col items-center text-center transition-all duration-300">
                <div className="mb-5 flex items-center justify-center">
                  <div className="relative rounded-3xl bg-white shadow-sm border border-gray-100 px-6 py-6 flex items-center justify-center transition-all duration-300 group-hover:shadow-lg group-hover:border-amber-300 group-hover:-translate-y-1">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-amber-400 flex items-center justify-center transition-all duration-300 group-hover:bg-amber-500 group-hover:scale-110">
                      <Globe className="w-6 h-6 sm:w-7 sm:h-7 text-white" strokeWidth={2.5} />
                    </div>
                  </div>
                </div>
                <h3 className="text-base sm:text-lg font-semibold mb-2.5 text-amber-500 transition-colors duration-300 group-hover:text-amber-600">
                  Add Numbers to IDNC
                </h3>
                <p className="text-[11px] sm:text-xs md:text-sm leading-relaxed text-gray-500 max-w-xs transition-colors duration-300 group-hover:text-gray-700">
                  Register phone numbers individually or in bulk to your Internal DNC list, ensuring compliance and preventing unwanted communications.
                </p>
              </div>

              {/* Step 3 */}
              <div className="group flex flex-col items-center text-center transition-all duration-300">
                <div className="mb-5 flex items-center justify-center">
                  <div className="relative rounded-3xl bg-white shadow-sm border border-gray-100 px-6 py-6 flex items-center justify-center transition-all duration-300 group-hover:shadow-lg group-hover:border-amber-300 group-hover:-translate-y-1">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-amber-400 flex items-center justify-center transition-all duration-300 group-hover:bg-amber-500 group-hover:scale-110">
                      <Shield className="w-6 h-6 sm:w-7 sm:h-7 text-white" strokeWidth={2.5} />
                    </div>
                  </div>
                </div>
                <h3 className="text-base sm:text-lg font-semibold mb-2.5 text-amber-500 transition-colors duration-300 group-hover:text-amber-600">
                  Verify & Monitor
                </h3>
                <p className="text-[11px] sm:text-xs md:text-sm leading-relaxed text-gray-500 max-w-xs transition-colors duration-300 group-hover:text-gray-700">
                  Search any phone number instantly to verify registration status across both IDNC and National DNC databases with detailed reporting.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 pt-16 pb-8">
        <div className="container mx-auto px-6">
          <div className=" mb-12">
            {/* Company Info */}
            <div className="w-full flex justify-between">
              <div className="">

              <div className="flex items-center gap-2 mb-4">
                {branding?.logoUrl && typeof branding.logoUrl === 'string' ? (
                  <Image 
                    src={branding.logoUrl} 
                    alt={branding.organizationName || "Logo"} 
                    width={32} 
                    height={32} 
                    className="rounded-lg w-[170px] h-auto"
                    unoptimized
                  />
                ) : (
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: primaryColor }}>
                    <Shield className="h-5 w-5 text-white" />
                  </div>
                )}
                <span className="text-white text-xl font-bold">{branding?.organizationName || "AR SHAAIR"}</span>
              </div>
              <p className="text-gray-400 mb-6 max-w-sm">
                {branding?.description || "IDNC - Internal Do Not Call compliance and verification platform. Ensuring legal protection, operational transparency, and improved agent efficiency."}
              </p>
              </div>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 rounded-full bg-gray-200 hover:bg-gray-700 flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-gray-200 hover:bg-gray-700 flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                  </svg>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-gray-200 hover:bg-gray-700 flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-gray-200 hover:bg-gray-700 flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
                  </svg>
                </a>
              </div>
            </div>

            {/* Product Links */}
            {/* <div>
              <h3 className="text-white font-semibold mb-4">Product</h3>
              <ul className="space-y-3">
                <li><Link href="#" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Pricing</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Integrations</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Updates</Link></li>
              </ul>
            </div> */}

            {/* Company Links */}
            {/* <div>
              <h3 className="text-white font-semibold mb-4">Company</h3>
              <ul className="space-y-3">
                <li><Link href="#" className="hover:text-white transition-colors">About</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Blog</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Careers</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Contact</Link></li>
              </ul>
            </div> */}

            {/* Resources Links */}
            {/* <div>
              <h3 className="text-white font-semibold mb-4">Resources</h3>
              <ul className="space-y-3">
                <li><Link href="#" className="hover:text-white transition-colors">Documentation</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Help Center</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Community</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">API Reference</Link></li>
              </ul>
            </div> */}
          </div>

          <div className="border-t border-gray-800 pt-8 mt-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex items-center gap-3">
                {branding?.logoUrl && typeof branding.logoUrl === 'string' ? (
                  <Image 
                    src={branding.logoUrl} 
                    alt={branding.organizationName || "Logo"} 
                    width={32} 
                    height={32} 
                    unoptimized
                    className="rounded-lg w-[170px] h-auto"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: primaryColor }}>
                    <Shield className="h-5 w-5 text-white" />
                  </div>
                )}
              </div>
              
              <p className="text-gray-400 text-sm text-center md:text-left">
                © {new Date().getFullYear()} All rights reserved.
              </p>
              
              <div className="flex gap-6 text-sm">
                <Link href="#" className="hover:text-white transition-colors">Privacy</Link>
                <Link href="#" className="hover:text-white transition-colors">Terms</Link>
                <Link href="#" className="hover:text-white transition-colors">Cookies</Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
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
      <div className="flex-shrink-0 mt-1 p-3 bg-purple-50 rounded-lg">{icon}</div>
      <div>
        <h3 className="text-xl font-semibold mb-2 text-gray-900">{title}</h3>
        <p className="text-gray-600 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
