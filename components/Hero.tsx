"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle2 } from "lucide-react";
import { useState } from "react";

const Hero = () => {
  const [email, setEmail] = useState("");

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-gray-900 dark:via-blue-950 dark:to-purple-950 py-20 lg:py-32">
      {/* Decorative background elements */}
      <div className="absolute top-20 right-10 w-96 h-96 bg-blue-200/30 dark:bg-blue-800/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 left-10 w-96 h-96 bg-purple-200/30 dark:bg-purple-800/20 rounded-full blur-3xl"></div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="max-w-2xl">
            {/* Badge */}
            <div className="inline-block mb-6">
              <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-4 py-2 rounded-full">
                Product Growth Solution in Single Platform.
              </span>
            </div>

            {/* Heading */}
            <h1 className="mb-6 text-5xl lg:text-6xl font-bold leading-tight text-gray-900 dark:text-white">
              We are here to make <br />
              <span className="relative inline-block">
                easy your business
                <svg className="absolute -bottom-2 left-0 w-full" height="12" viewBox="0 0 300 12" fill="none">
                  <path d="M1 11C100 1, 200 1, 299 11" stroke="currentColor" strokeWidth="2" className="text-indigo-600"/>
                </svg>
              </span>
              <br />
              payments
            </h1>

            {/* Subheading */}
            <p className="mb-8 text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
              Never at water me might. On formed merits hunted unable <br className="hidden lg:block" />
              merely by mr whence or. Possession the unpleasing simplicity <br className="hidden lg:block" />
              her uncommonly.
            </p>

            {/* Email Form */}
            <div className="mb-8 flex flex-col sm:flex-row gap-3 max-w-md">
              <Input
                type="email"
                placeholder="Register using email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 h-12 px-4 rounded-lg border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
              />
              <Button className="h-12 px-8 bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 dark:text-gray-900 text-white rounded-lg font-medium">
                Submit
              </Button>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <span className="text-sm text-gray-700 dark:text-gray-300">Free Register</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <span className="text-sm text-gray-700 dark:text-gray-300">Great Service</span>
              </div>
            </div>
          </div>

          {/* Right - Floating Cards */}
          <div className="relative hidden lg:block">
            {/* Floating Card 1 */}
            <div className="absolute top-0 right-0 w-64 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 transform rotate-6 hover:rotate-0 transition-transform duration-300">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Recent Product</span>
                <div className="flex gap-1">
                  <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                  <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                </div>
              </div>
              <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">122,657</div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"></div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-pink-500 to-orange-500"></div>
              </div>
            </div>

            {/* Floating Card 2 */}
            <div className="absolute top-32 right-20 w-56 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-5 transform -rotate-3 hover:rotate-0 transition-transform duration-300">
              <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">1,10,918</div>
              <div className="flex items-center gap-2 mb-3">
                <div className="flex-1 h-2 bg-gradient-to-r from-orange-400 to-yellow-400 rounded-full"></div>
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">$3,657</div>
            </div>

            {/* Floating Card 3 */}
            <div className="absolute top-64 right-10 w-60 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 transform rotate-3 hover:rotate-0 transition-transform duration-300">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">2 Active</span>
                <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">$4,900</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-red-500 to-pink-500 flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"/>
                  </svg>
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"/>
                  </svg>
                </div>
              </div>
            </div>

            {/* Decorative elements */}
            <div className="absolute top-10 left-0 w-20 h-20 opacity-20">
              <svg viewBox="0 0 100 100" className="text-indigo-600">
                <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="5,5"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
