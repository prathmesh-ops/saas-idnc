"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Shield, Mail, Lock, User } from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";

export default function DNCLoginPage() {
  const router = useRouter();
  const { tenant } = useTenant();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agentName, setAgentName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Mock authentication
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Determine role based on email
      let userRole = "agent";
      let userName = agentName || "User";
      
      if (email.toLowerCase().includes("admin")) {
        userRole = "admin";
        userName = "Admin User";
      }

      // Store auth data
      sessionStorage.setItem("auth_token", "mock_token_" + Date.now());
      sessionStorage.setItem("user_role", userRole);
      sessionStorage.setItem("user_email", email);
      sessionStorage.setItem("user_name", userName);

      // Redirect based on role
      if (userRole === "admin") {
        router.push("/dnc/admin/dashboard");
      } else {
        router.push("/dnc/agent/dashboard");
      }

    } catch (err) {
      setError("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-rose-400 to-transparent opacity-40 rounded-bl-full"></div>
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-yellow-400 to-transparent opacity-30 rounded-tr-full"></div>
      
      {/* Left/Right Sliding Panel - Primary Welcome Section */}
      <div
        className={
          `hidden lg:flex lg:absolute lg:inset-y-0 lg:w-5/12 bg-[hsl(var(--primary))] overflow-hidden 
           transition-all duration-500 ease-in-out ` +
          (isLogin ? "lg:left-0 lg:right-auto" : "lg:right-0 lg:left-auto")
        }
      >
        {/* Decorative circles */}
        <div className="absolute top-20 right-10 w-32 h-32 bg-white/10 rounded-full"></div>
        <div className="absolute bottom-32 left-10 w-40 h-40 bg-white/10 rounded-full"></div>
        <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-white/5 rounded-full"></div>
        
        <div className="relative z-10 flex flex-col items-start justify-center px-16 w-full">
          {/* Logo */}
          <div className="flex items-center gap-2 mb-16 bg-white/10 px-4 py-2 rounded-lg backdrop-blur-sm">
            <Shield className="w-6 h-6 text-white" />
            <span className="text-white font-semibold text-lg">{tenant?.name || "West USA"}</span>
          </div>
          
          {/* Welcome Text */}
          <div className="text-white">
            <h1 className="text-5xl font-bold mb-6">Welcome Back!</h1>
            <p className="text-white/90 text-lg mb-12 max-w-sm leading-relaxed">
              To keep connected with us please login with your personal info
            </p>
            
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-[hsl(var(--primary))] px-12 py-6 rounded-full text-base font-semibold transition-all duration-300"
            >
              {isLogin ? "SIGN UP" : "SIGN IN"}
            </button>
          </div>
        </div>
      </div>

      {/* Form Panel - shifts opposite to sliding panel */}
      <div
        className={
          `flex-1 bg-white flex items-center justify-center p-6 md:p-8 relative z-10 
           transition-all duration-500 ease-in-out ` +
          (isLogin ? "lg:ml-[41.666%] lg:mr-0" : "lg:mr-[41.666%] lg:ml-0")
        }
      >
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <Shield className="w-6 h-6 text-[hsl(var(--primary))]" />
            <span className="text-[hsl(var(--primary))] font-semibold text-lg">{tenant?.name || "West USA"}</span>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-[hsl(var(--primary))] mb-6">
              {isLogin ? "Sign In" : "Create Account"}
            </h2>
            
            <p className="text-gray-500 text-sm mb-6">
              or use your email for {isLogin ? "login" : "registration"}:
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Name"
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                  required={!isLogin}
                  className="w-full pl-12 h-14 bg-gray-100 border-0 rounded-lg focus:bg-white focus:ring-2 focus:ring-[hsl(var(--primary))] transition-all"
                />
              </div>
            )}
            
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-12 h-14 bg-gray-100 border-0 rounded-lg focus:bg-white focus:ring-2 focus:ring-[hsl(var(--primary))] transition-all"
              />
            </div>
            
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-12 h-14 bg-gray-100 border-0 rounded-lg focus:bg-white focus:ring-2 focus:ring-[hsl(var(--primary))] transition-all"
              />
            </div>

            <button
              type="submit"
              className="w-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-full text-base shadow-lg hover:shadow-xl transition-all duration-300 mt-8"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Please wait...
                </span>
              ) : (
                isLogin ? "SIGN IN" : "SIGN UP"
              )}
            </button>
          </form>

          {/* Mobile toggle */}
          <div className="lg:hidden mt-8 text-center">
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm text-gray-600 hover:text-[hsl(var(--primary))] transition-colors"
            >
              {isLogin ? (
                <>
                  Don&apos;t have an account? 
                  <span className="text-[hsl(var(--primary))] font-semibold ml-1">Sign up</span>
                </>
              ) : (
                <>
                  Already have an account? 
                  <span className="text-[hsl(var(--primary))] font-semibold ml-1">Sign in</span>
                </>
              )}
            </button>
          </div>

          {/* Info */}
          <div className="mt-8 text-center text-xs text-gray-500">
            <p>Demo Credentials:</p>
            <p className="mt-1">Admin: admin@example.com | Agent: agent@example.com</p>
          </div>
        </div>
      </div>
    </div>
  );
}
