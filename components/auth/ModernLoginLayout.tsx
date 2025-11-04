"use client";

import ModernLoginForm from "./ModernLoginForm";

interface ModernLoginLayoutProps {
  onSubmit: (email: string, password: string, rememberMe: boolean) => Promise<void>;
  loading?: boolean;
  error?: string;
  title?: string;
  showForgotPassword?: boolean;
  showCreateAccount?: boolean;
  forgotPasswordLink?: string;
  createAccountLink?: string;
  illustrationSide?: "left" | "right";
}

export default function ModernLoginLayout({
  onSubmit,
  loading = false,
  error = "",
  title = "Sign in to your Account",
  showForgotPassword = true,
  showCreateAccount = true,
  forgotPasswordLink = "/forgot-password",
  createAccountLink = "/register",
  illustrationSide = "right",
}: ModernLoginLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-100 to-blue-100 dark:from-purple-900 dark:via-pink-900 dark:to-blue-900 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl">
        {/* Main Container with Half-Round Design */}
        <div className={`relative bg-white rounded-[3rem] shadow-2xl overflow-hidden ${illustrationSide === "left" ? "flex-row-reverse" : ""}`}>
          <div className="grid lg:grid-cols-2">
            {/* Form Side */}
            <div className={`p-8 lg:p-12 flex items-center justify-center ${illustrationSide === "left" ? "lg:order-2" : "lg:order-1"}`}>
              <ModernLoginForm
                onSubmit={onSubmit}
                loading={loading}
                error={error}
                title={title}
                showForgotPassword={showForgotPassword}
                showCreateAccount={showCreateAccount}
                forgotPasswordLink={forgotPasswordLink}
                createAccountLink={createAccountLink}
              />
            </div>

            {/* Illustration Side with Half-Round Cut */}
            <div className={`relative hidden lg:block ${illustrationSide === "left" ? "lg:order-1" : "lg:order-2"}`}>
              {/* Half-Round Shape Container */}
              <div className={`h-full ${illustrationSide === "left" ? "rounded-l-[50%]" : "rounded-r-[50%]"} overflow-hidden`}>
                {/* Main Illustration Container */}
                <div className="relative h-full bg-gradient-to-br from-indigo-600 via-purple-600 to-blue-600 p-12 overflow-hidden">
                {/* Decorative Elements */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-400/20 rounded-full blur-3xl"></div>

                {/* Tropical Leaves */}
                <div className="absolute top-4 right-4 opacity-30">
                  <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
                    <path d="M60 10 Q80 30, 60 50 Q40 30, 60 10" fill="currentColor" className="text-white" />
                    <path d="M60 50 Q80 70, 60 90 Q40 70, 60 50" fill="currentColor" className="text-white" />
                  </svg>
                </div>

                {/* Central Illustration */}
                <div className="relative z-10 flex items-center justify-center h-96">
                  {/* Person Figure */}
                  <div className="relative">
                    {/* Person */}
                    <div className="w-32 h-32 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center shadow-2xl">
                      <div className="w-16 h-16 bg-white rounded-full"></div>
                    </div>

                    {/* Floating Icons Around Person */}
                    {/* Cloud Icon - Top */}
                    <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-20 h-20 bg-cyan-400 rounded-2xl flex items-center justify-center shadow-xl animate-bounce">
                      <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M5.5 16a3.5 3.5 0 01-.369-6.98 4 4 0 117.753-1.977A4.5 4.5 0 1113.5 16h-8z" />
                      </svg>
                    </div>

                    {/* Message Icon - Left */}
                    <div className="absolute top-8 -left-24 w-16 h-16 bg-purple-400 rounded-2xl flex items-center justify-center shadow-xl animate-pulse">
                      <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2 5a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V5zm3.293 1.293a1 1 0 011.414 0l3.293 3.293 3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                      </svg>
                    </div>

                    {/* Bitcoin Icon - Right Top */}
                    <div className="absolute top-4 -right-20 w-20 h-20 bg-orange-400 rounded-full flex items-center justify-center shadow-xl">
                      <span className="text-3xl text-white font-bold">₿</span>
                    </div>

                    {/* Speaker Icon - Right Bottom */}
                    <div className="absolute bottom-4 -right-24 w-18 h-18 bg-yellow-400 rounded-2xl flex items-center justify-center shadow-xl animate-pulse">
                      <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd" />
                      </svg>
                    </div>

                    {/* Heart Icon - Bottom Left */}
                    <div className="absolute bottom-0 -left-20 w-16 h-16 bg-pink-400 rounded-full flex items-center justify-center shadow-xl">
                      <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                      </svg>
                    </div>

                    {/* Chart Icon - Bottom */}
                    <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-18 h-18 bg-green-400 rounded-2xl flex items-center justify-center shadow-xl animate-bounce">
                      <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}
