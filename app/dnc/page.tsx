"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import {
  TrendingUp,
  BarChart3,
  Users,
  Shield,
  Check,
  ArrowRight,
  Menu,
  Star,
  Zap,
  Lock,
  Globe,
  Search,
  FileCheck,
} from "lucide-react";
import Link from "next/link";
import { PageLoader } from "@/components/ui/page-loader";
import { useEffect } from "react";
import { WestUSALogo } from "@/components/ui/WestUSALogo";
import Image from "next/image";

export default function DNCLandingPage() {
  const router = useRouter();

  // Prefetch common routes for instant navigation
  useEffect(() => {
    router.prefetch("/dnc/login");
    router.prefetch("/dnc/signup");
    router.prefetch("/dnc/admin/dashboard");
    router.prefetch("/dnc/agent/dashboard");
  }, [router]);

  // Redirect authenticated users to dashboard
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    const user = localStorage.getItem("user");
    if (token && user) {
      try {
        const userData = JSON.parse(user);
        const userRole = userData.role_code;

        if (
          userRole === "organization_admin" ||
          userRole === "organization_subadmin" ||
          userRole === "admin"
        ) {
          router.push("/dnc/admin/dashboard");
        } else if (userRole === "agent") {
          router.push("/dnc/agent/dashboard");
        } else {
          // Default to admin dashboard for unknown roles
          router.push("/dnc/admin/dashboard");
        }
      } catch (error) {
        console.error("Error parsing user data:", error);
      }
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-[#F8FAFC]">
      {/* Navbar */}
      <nav className="border-b border-[#1F56A3]/20 bg-white/90 backdrop-blur-sm sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <Image
                src="/logo.png"
                alt="IDNC Logo"
                width={170}
                height={50}
                className=" w-auto"
              />
            </div>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex md:hidden items-center gap-8">
              <Link
                href="#features"
                className="text-[#7A7B7B] hover:text-[#1F56A3] transition-colors text-sm font-semibold"
              >
                Features
              </Link>
              <button
                onClick={() =>
                  document
                    .getElementById("compliance")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="text-[#7A7B7B] hover:text-[#1F56A3] transition-colors text-sm font-semibold"
              >
                Compliance
              </button>
              <button
                onClick={() =>
                  document
                    .getElementById("how-it-works")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="text-[#7A7B7B] hover:text-[#1F56A3] transition-colors text-sm font-semibold"
              >
                Solutions
              </button>
            </div>

            {/* CTA Buttons */}
            <div className="hidden md:flex items-center gap-4">
              <Link href="/dnc/login">
                <Button
                  variant="ghost"
                  className="font-medium text-[#7A7B7B] hover:text-white border border-[#1F56A3]/30 hover:border-[#1F56A3]/50 transition-all duration-200"
                >
                  Sign In
                </Button>
              </Link>
              <Link href="/dnc/signup">
                <Button className="font-medium rounded-lg px-6 text-white bg-gradient-to-r from-[#1F56A3] to-[#192B42] hover:from-[#1F56A3]/90 hover:to-[#192B42]/90 transition-all duration-200 shadow-md hover:shadow-lg">
                  Get Started
                </Button>
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button className="text-[#7A7B7B] hover:text-[#1F56A3] transition-colors">
                <Menu className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16 md:pt-32 md:pb-24">
        {/* Background decorative elements */}
        <div className="absolute top-20 right-0 w-96 h-96 bg-gradient-to-br from-[#1F56A3]/30 to-[#192B42]/30 rounded-full blur-3xl opacity-40"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-br from-[#FFC20E]/20 to-[#1F56A3]/20 rounded-full blur-3xl opacity-30"></div>

        <div className="container mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Column - Content */}
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#1F56A3]/10 to-[#192B42]/10 rounded-full mb-6">
                <div className="w-2 h-2 bg-[#1F56A3] rounded-full animate-pulse"></div>
                <span className="text-sm font-semibold text-[#1F56A3]">
                  TCPA Compliant Solution
                </span>
              </div>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-[#192B42] mb-6 leading-tight">
                IDNC Compliance Made Simple,
              </h1>
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-[#1F56A3] to-[#192B42] bg-clip-text text-transparent">
                Protect Your Business from Non-Compliant Calls
              </h2>
              <p className="text-[#7A7B7B] text-lg mb-8 max-w-xl leading-relaxed">
                IDNC is your all-in-one compliance and verification platform
                ensuring your agents follow Do Not Call regulations while
                protecting you from TCPA penalties.
              </p>
              <p className="text-[#7A7B7B] mb-8 leading-relaxed">
                Verify numbers instantly, manage internal IDNC registries, and
                stay compliant with U.S. telecommunication laws.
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
                  style={{ backgroundColor: "#1F56A3" }}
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
                    <div className="bg-gradient-to-br from-[#1F56A3]/10 to-white rounded-xl p-4 border border-[#1F56A3]/20">
                      <div className="flex items-start justify-between mb-2">
                        <div className="text-xs font-semibold text-[#1F56A3]">
                          Verified Numbers
                        </div>
                        <TrendingUp className="h-4 w-4 text-[#1F56A3]" />
                      </div>
                      <div className="text-2xl font-bold text-[#192B42] mb-1">
                        2.5K
                      </div>
                      <div className="text-xs text-[#1F56A3]">+12.5%</div>
                    </div>

                    {/* Card 2 */}
                    <div className="bg-gradient-to-br from-[#FFC20E]/10 to-white rounded-xl p-4 border border-[#FFC20E]/20">
                      <div className="flex items-start justify-between mb-2">
                        <div className="text-xs font-semibold text-[#FFC20E]">
                          Organizations
                        </div>
                        <BarChart3 className="h-4 w-4 text-[#FFC20E]" />
                      </div>
                      <div className="text-2xl font-bold text-[#192B42] mb-1">
                        189
                      </div>
                      <div className="text-xs text-[#FFC20E]">+8.2%</div>
                    </div>

                    {/* Card 3 */}
                    <div className="bg-gradient-to-br from-[#BA2C2C]/10 to-white rounded-xl p-4 border border-[#BA2C2C]/20">
                      <div className="flex items-start justify-between mb-2">
                        <div className="text-xs font-semibold text-[#BA2C2C]">
                          Compliance Rate
                        </div>
                        <Zap className="h-4 w-4 text-[#BA2C2C]" />
                      </div>
                      <div className="text-2xl font-bold text-[#192B42] mb-1">
                        98%
                      </div>
                      <div className="text-xs text-[#BA2C2C]">+15.3%</div>
                    </div>

                    {/* Card 4 */}
                    <div className="bg-gradient-to-br from-[#7A7B7B]/10 to-white rounded-xl p-4 border border-[#7A7B7B]/20">
                      <div className="flex items-start justify-between mb-2">
                        <div className="text-xs font-semibold text-[#7A7B7B]">
                          Active Agents
                        </div>
                        <Users className="h-4 w-4 text-[#7A7B7B]" />
                      </div>
                      <div className="text-2xl font-bold text-[#192B42] mb-1">
                        1.2K
                      </div>
                      <div className="text-xs text-[#7A7B7B]">+9.1%</div>
                    </div>
                  </div>

                  {/* Chart Area */}
                  <div className="bg-gradient-to-br from-[#F8FAFC] to-white rounded-xl p-4 border border-[#1F56A3]/20 h-40 flex items-end justify-between gap-2">
                    {[40, 70, 45, 80, 60, 90, 55, 75].map((height, i) => (
                      <div
                        key={i}
                        className="flex-1 bg-gradient-to-t from-[#1F56A3] to-[#FFC20E] rounded-t"
                        style={{ height: `${height}%` }}
                      ></div>
                    ))}
                  </div>
                </div>

                {/* Floating Elements */}
                <div className="absolute -top-6 -right-6 bg-white rounded-xl shadow-lg p-4 border border-[#1F56A3]/20 transform rotate-6">
                  <div className="text-xs font-semibold text-[#1F56A3] mb-1">
                    Real-Time Verification
                  </div>
                  <div className="text-sm font-bold text-[#192B42]">
                    Instant DNC check against
                  </div>
                  <div className="text-xs text-[#7A7B7B] mt-2">
                    internal IDNC registries and TCPA rules.
                  </div>
                  <div className="text-xs text-[#7A7B7B]">
                    Preventing costly compliance violations.
                  </div>
                </div>

                <div className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-lg p-4 border border-[#1F56A3]/20 transform -rotate-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#1F56A3] to-[#FFC20E]"></div>
                    <div>
                      <div className="text-sm font-bold text-[#192B42]">
                        Sarah Johnson
                      </div>
                      <div className="text-xs text-[#7A7B7B]">
                        Verified Agent
                      </div>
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
      <section
        id="features"
        className="py-14 md:py-20 px-4 bg-gradient-to-br from-[#F8FAFC] to-white"
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#1F56A3]/10 to-[#192B42]/10 rounded-full mb-6">
              <div className="w-2 h-2 bg-[#1F56A3] rounded-full animate-pulse"></div>
              <span className="text-sm font-semibold text-[#1F56A3]">
                ENTERPRISE SOLUTIONS
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 md:mb-4 text-[#192B42]">
              Enterprise Features
            </h2>
            <p className="text-base md:text-lg text-[#7A7B7B] max-w-2xl mx-auto">
              Comprehensive tools designed for compliance professionals
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3 md:gap-6">
            <div className="group bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-[#1F56A3]/20 hover:border-[#1F56A3]/40 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#1F56A3]/10 to-[#192B42]/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="relative z-10">
                <div className="w-14 h-14 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <Shield className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-[#192B42]">
                  TCPA Compliance
                </h3>
                <p className="text-[#7A7B7B] leading-relaxed">
                  Stay compliant with TCPA regulations and manage your internal
                  IDNC registry with automated validation and audit trails.
                </p>
              </div>
            </div>

            <div className="group bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-[#FFC20E]/20 hover:border-[#FFC20E]/40 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#FFC20E]/10 to-[#1F56A3]/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="relative z-10">
                <div className="w-14 h-14 bg-gradient-to-br from-[#FFC20E] to-[#1F56A3] rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <FileCheck className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-[#192B42]">
                  Bulk Registration
                </h3>
                <p className="text-[#7A7B7B] leading-relaxed">
                  Efficiently register multiple phone numbers to the Internal
                  IDNC registry with CSV upload and instant validation.
                </p>
              </div>
            </div>

            <div className="group bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-[#BA2C2C]/20 hover:border-[#BA2C2C]/40 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#BA2C2C]/10 to-[#1F56A3]/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="relative z-10">
                <div className="w-14 h-14 bg-gradient-to-br from-[#BA2C2C] to-[#1F56A3] rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <Search className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-[#192B42]">
                  Dual Verification
                </h3>
                <p className="text-[#7A7B7B] leading-relaxed">
                  Search both IDNC and National DNC registries simultaneously
                  with detailed results and compliance history.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compliance Section */}
      <section
        id="compliance"
        className="py-14 md:py-20 px-4 bg-gradient-to-br from-white to-[#F8FAFC]"
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#1F56A3]/10 to-[#192B42]/10 rounded-full mb-6">
              <div className="w-2 h-2 bg-[#1F56A3] rounded-full animate-pulse"></div>
              <span className="text-sm font-semibold text-[#1F56A3]">
                COMPLIANCE PROTECTION
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 md:mb-4 text-[#192B42]">
              TCPA Compliance & Protection
            </h2>
            <p className="text-base md:text-lg text-[#7A7B7B] max-w-2xl mx-auto">
              Stay protected from costly TCPA violations with our comprehensive
              compliance tools
            </p>
          </div>

          <div className="flex justify-center">
            <div className="bg-gradient-to-br from-white to-[#F8FAFC] rounded-2xl p-8 shadow-lg border border-[#1F56A3]/20 max-w-2xl">
              <div className="w-16 h-16 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-2xl flex items-center justify-center mb-6">
                <Lock className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-[#192B42]">
                Our Protection
              </h3>
              <ul className="space-y-4 text-[#7A7B7B]">
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-[#1F56A3] mt-0.5 flex-shrink-0" />
                  <span>Real-time DNC verification before calls</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-[#1F56A3] mt-0.5 flex-shrink-0" />
                  <span>Internal IDNC + National DNC registry checks</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-[#1F56A3] mt-0.5 flex-shrink-0" />
                  <span>Complete audit trail and compliance reports</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-[#1F56A3] mt-0.5 flex-shrink-0" />
                  <span>Automated agent compliance enforcement</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section
        id="how-it-works"
        className="py-14 md:py-20 px-4 bg-gradient-to-br from-[#F8FAFC] to-white"
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10 md:mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#1F56A3]/10 to-[#192B42]/10 rounded-full mb-6">
              <div className="w-2 h-2 bg-[#1F56A3] rounded-full animate-pulse"></div>
              <span className="text-sm font-semibold text-[#1F56A3]">
                GET STARTED
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 md:mb-4 text-[#192B42]">
              Simple Three-Step Process
            </h2>
            <p className="text-base md:text-lg text-[#7A7B7B]">
              Get started in minutes with our streamlined workflow
            </p>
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
                    <polygon points="0 0, 8 4, 0 8" fill="#1F56A3" />
                  </marker>
                  <marker
                    id="arrowHead2"
                    markerWidth="8"
                    markerHeight="8"
                    refX="6"
                    refY="4"
                    orient="auto"
                  >
                    <polygon points="0 0, 8 4, 0 8" fill="#1F56A3" />
                  </marker>
                </defs>
                {/* First arrow: Step 1 to Step 2 - curves upward then down */}
                <path
                  d="M 230 140 Q 360 50, 490 120"
                  stroke="#1F56A3"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                  fill="none"
                  strokeLinecap="round"
                  markerEnd="url(#arrowHead1)"
                />
                {/* Second arrow: Step 2 to Step 3 - curves upward then down */}
                <path
                  d="M 710 120 Q 840 50, 970 140"
                  stroke="#1F56A3"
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
                  <div className="relative rounded-3xl bg-white shadow-sm border border-[#1F56A3]/20 px-6 py-6 flex items-center justify-center transition-all duration-300 group-hover:shadow-lg group-hover:border-[#1F56A3]/40 group-hover:-translate-y-1">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-[#1F56A3] to-[#192B42] flex items-center justify-center transition-all duration-300 group-hover:scale-110">
                      <FileCheck
                        className="w-6 h-6 sm:w-7 sm:h-7 text-white"
                        strokeWidth={2.5}
                      />
                    </div>
                  </div>
                </div>
                <h3 className="text-base sm:text-lg font-semibold mb-2.5 text-[#1F56A3] transition-colors duration-300 group-hover:text-[#192B42]">
                  Register Your Account
                </h3>
                <p className="text-[11px] sm:text-xs md:text-sm leading-relaxed text-[#7A7B7B] max-w-xs transition-colors duration-300 group-hover:text-[#192B42]">
                  Create your secure account using your organization email
                  address and complete the required TCPA acknowledgment to
                  ensure compliance.
                </p>
              </div>

              {/* Step 2 */}
              <div className="group flex flex-col items-center text-center transition-all duration-300">
                <div className="mb-5 flex items-center justify-center">
                  <div className="relative rounded-3xl bg-white shadow-sm border border-[#FFC20E]/20 px-6 py-6 flex items-center justify-center transition-all duration-300 group-hover:shadow-lg group-hover:border-[#FFC20E]/40 group-hover:-translate-y-1">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-[#FFC20E] to-[#1F56A3] flex items-center justify-center transition-all duration-300 group-hover:scale-110">
                      <Globe
                        className="w-6 h-6 sm:w-7 sm:h-7 text-white"
                        strokeWidth={2.5}
                      />
                    </div>
                  </div>
                </div>
                <h3 className="text-base sm:text-lg font-semibold mb-2.5 text-[#FFC20E] transition-colors duration-300 group-hover:text-[#1F56A3]">
                  Add Numbers to IDNC
                </h3>
                <p className="text-[11px] sm:text-xs md:text-sm leading-relaxed text-[#7A7B7B] max-w-xs transition-colors duration-300 group-hover:text-[#192B42]">
                  Register phone numbers individually or in bulk to your
                  Internal IDNC list, ensuring compliance and preventing unwanted
                  communications.
                </p>
              </div>

              {/* Step 3 */}
              <div className="group flex flex-col items-center text-center transition-all duration-300">
                <div className="mb-5 flex items-center justify-center">
                  <div className="relative rounded-3xl bg-white shadow-sm border border-[#BA2C2C]/20 px-6 py-6 flex items-center justify-center transition-all duration-300 group-hover:shadow-lg group-hover:border-[#BA2C2C]/40 group-hover:-translate-y-1">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-[#BA2C2C] to-[#1F56A3] flex items-center justify-center transition-all duration-300 group-hover:scale-110">
                      <Shield
                        className="w-6 h-6 sm:w-7 sm:h-7 text-white"
                        strokeWidth={2.5}
                      />
                    </div>
                  </div>
                </div>
                <h3 className="text-base sm:text-lg font-semibold mb-2.5 text-[#BA2C2C] transition-colors duration-300 group-hover:text-[#1F56A3]">
                  Verify & Monitor
                </h3>
                <p className="text-[11px] sm:text-xs md:text-sm leading-relaxed text-[#7A7B7B] max-w-xs transition-colors duration-300 group-hover:text-[#192B42]">
                  Search any phone number instantly to verify registration
                  status across both IDNC and National DNC databases with
                  detailed reporting.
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
                  <Image
                    src="/logo.png"
                    alt="DNC Logo"
                    width={170}
                    height={50}
                    className=" w-auto"
                  />
                </div>
                <p className="text-gray-400 mb-6 max-w-sm">
                  {
                    "IDNC - Internal Do Not Call compliance and verification platform. Ensuring legal protection, operational transparency, and improved agent efficiency."
                  }
                </p>
              </div>
              <div className="flex gap-4">
                <a
                  href="#"
                  className="w-10 h-10 rounded-full bg-gray-200 hover:bg-gray-700 flex items-center justify-center transition-colors"
                >
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>
                <a
                  href="#"
                  className="w-10 h-10 rounded-full bg-gray-200 hover:bg-gray-700 flex items-center justify-center transition-colors"
                >
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                  </svg>
                </a>
                <a
                  href="#"
                  className="w-10 h-10 rounded-full bg-gray-200 hover:bg-gray-700 flex items-center justify-center transition-colors"
                >
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                </a>
                <a
                  href="#"
                  className="w-10 h-10 rounded-full bg-gray-200 hover:bg-gray-700 flex items-center justify-center transition-colors"
                >
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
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
                <Image
                  src="/logo.png"
                  alt="IDNC Logo"
                  width={170}
                  height={50}
                  className=" w-auto"
                />
              </div>

              <p className="text-gray-400 text-sm text-center md:text-left">
                © {new Date().getFullYear()} All rights reserved.
              </p>

              <div className="flex gap-6 text-sm">
                <Link href="#" className="hover:text-white transition-colors">
                  Privacy
                </Link>
                <Link href="#" className="hover:text-white transition-colors">
                  Terms
                </Link>
                <Link href="#" className="hover:text-white transition-colors">
                  Cookies
                </Link>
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
      <div className="flex-shrink-0 mt-1 p-3 bg-purple-50 rounded-lg">
        {icon}
      </div>
      <div>
        <h3 className="text-xl font-semibold mb-2 text-gray-900">{title}</h3>
        <p className="text-gray-600 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
