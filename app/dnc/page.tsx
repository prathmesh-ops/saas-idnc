"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Shield, Zap, Lock, MessageCircle, Code, BarChart3, ShieldCheck, Clock } from "lucide-react";
import Link from "next/link";

export default function DNCLandingPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="bg-gradient-to-r from-purple-700 to-purple-600 text-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <Shield className="h-8 w-8" />
              <span className="text-2xl font-bold">Codext</span>
            </div>

            {/* Navigation */}
            <div className="hidden md:flex items-center gap-8">
              <Link href="#" className="hover:text-purple-200 transition-colors">Home</Link>
              <Link href="#" className="hover:text-purple-200 transition-colors">Services</Link>
              <Link href="#" className="hover:text-purple-200 transition-colors">Pricing</Link>
              <Link href="#" className="hover:text-purple-200 transition-colors">Testimonials</Link>
              <Link href="#" className="hover:text-purple-200 transition-colors">Blog</Link>
            </div>

            {/* CTA Button */}
            <Button className="bg-cyan-400 hover:bg-cyan-500 text-gray-900 font-semibold">
              Free Trial
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-purple-700 via-purple-600 to-purple-800 text-white py-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="max-w-xl">
              <h1 className="text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                Codext one of <br />
                the best system <br />
                in SAAS.
              </h1>
              <p className="text-lg text-purple-100 mb-8">
                Slate helps you see how many more days you need to work to reach your financial goal for the month and year. A nulla nulla enim ipsum dolor sit. Aliqu leu, sed laoreet ex.
              </p>
              <Button className="bg-cyan-400 hover:bg-cyan-500 text-gray-900 font-semibold px-8 py-6 text-lg">
                Try & Live Demo
              </Button>
            </div>

            {/* Right - 3D Isometric Illustration */}
            <div className="relative">
              <div className="relative z-10">
                {/* Placeholder for isometric illustration */}
                <div className="bg-purple-500/30 rounded-3xl p-8 backdrop-blur-sm border border-purple-400/30">
                  <div className="aspect-square bg-gradient-to-br from-purple-400 to-pink-400 rounded-2xl flex items-center justify-center">
                    <div className="text-center">
                      <Shield className="h-32 w-32 mx-auto mb-4 opacity-50" />
                      <p className="text-sm opacity-75">3D Isometric Illustration</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section - It's helpful for operating system */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left - Illustration */}
            <div className="relative">
              <div className="bg-purple-100 dark:bg-purple-900/20 rounded-3xl p-8">
                <div className="aspect-square bg-gradient-to-br from-purple-400 to-blue-400 rounded-2xl flex items-center justify-center">
                  <div className="text-center text-white">
                    <BarChart3 className="h-32 w-32 mx-auto mb-4 opacity-75" />
                    <p className="text-sm">Analytics Illustration</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right - Features List */}
            <div>
              <h2 className="text-4xl font-bold mb-8 text-gray-900 dark:text-white">
                It's helpful for operating <br />
                system
              </h2>
              <div className="space-y-6">
                <FeatureItem
                  icon={<Zap className="h-6 w-6 text-orange-500" />}
                  title="Ultra fast & Secure"
                  description="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc orci purus, eleifend eu dui vitae"
                />
                <FeatureItem
                  icon={<Lock className="h-6 w-6 text-green-500" />}
                  title="Allows customization"
                  description="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc orci purus, eleifend eu dui vitae"
                />
                <FeatureItem
                  icon={<MessageCircle className="h-6 w-6 text-blue-500" />}
                  title="Smart contract"
                  description="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc orci purus, eleifend eu dui vitae"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Best Features Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 text-gray-900 dark:text-white">
              We Provides best Feature <br />
              for customer
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            <FeatureCard
              icon={<Code className="h-12 w-12 text-purple-600" />}
              title="Clean Code"
              description="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc orci purus"
              bgColor="bg-purple-100 dark:bg-purple-900/20"
              buttonColor="bg-purple-600"
            />
            <FeatureCard
              icon={<BarChart3 className="h-12 w-12 text-orange-600" />}
              title="Data Analytic"
              description="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc orci purus"
              bgColor="bg-orange-100 dark:bg-orange-900/20"
              buttonColor="bg-orange-600"
            />
            <FeatureCard
              icon={<ShieldCheck className="h-12 w-12 text-cyan-600" />}
              title="Fully Secured"
              description="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc orci purus"
              bgColor="bg-cyan-100 dark:bg-cyan-900/20"
              buttonColor="bg-cyan-600"
            />
            <FeatureCard
              icon={<Clock className="h-12 w-12 text-pink-600" />}
              title="24/7 Support"
              description="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc orci purus"
              bgColor="bg-pink-100 dark:bg-pink-900/20"
              buttonColor="bg-pink-600"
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
  bgColor,
  buttonColor,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  bgColor: string;
  buttonColor: string;
}) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all">
      <div className={`${bgColor} w-20 h-20 rounded-2xl flex items-center justify-center mb-6`}>
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">{title}</h3>
      <p className="text-gray-600 dark:text-gray-300 text-sm mb-6">{description}</p>
      <Button className={`${buttonColor} hover:opacity-90 text-white w-full`}>
        Learn More
      </Button>
    </div>
  );
}
