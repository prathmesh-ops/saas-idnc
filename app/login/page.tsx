"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, Sparkles, Shield, TrendingUp, Users, Zap, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDispatch } from "react-redux";
import { loginSuccess } from "@/store/actions/authActions";
import { useTenant } from "@/app/tenant/TenantContext";
import { cn } from "@/lib/utils";

const welcomeMessages = [
  "Welcome Back, Admin!",
  "Manage Everything in One Place",
  "Secure. Powerful. Efficient.",
];

const features = [
  { icon: Shield, text: "Enterprise-Grade Security" },
  { icon: TrendingUp, text: "Real-Time Analytics Dashboard" },
  { icon: Users, text: "Multi-Organization Management" },
  { icon: Zap, text: "Lightning Fast Performance" },
];

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { tenant } = useTenant();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [emailValid, setEmailValid] = useState<boolean | null>(null);
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [shake, setShake] = useState(false);

  // Rotating welcome messages
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMessageIndex((prev) => (prev + 1) % welcomeMessages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Email validation
  useEffect(() => {
    if (email.length === 0) {
      setEmailValid(null);
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    setEmailValid(emailRegex.test(email));
  }, [email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    if (!emailValid) {
      setError("Please enter a valid email address");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Mock authentication - replace with actual API
      // For demo: superadmin@example.com = superadmin, others = regular users
      let userRole = "user";
      let userName = "User";
      
      if (email.toLowerCase().includes("superadmin")) {
        userRole = "superadmin";
        userName = "Super Admin";
      } else {
        userName = "Regular User";
      }

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      const mockUser = {
        id: "user_123",
        email: email,
        name: userName,
        role: userRole,
        tenant_id: tenant?.tenant_id || "tenant_default",
      };

      const mockToken = "mock_jwt_token_" + Date.now();

      // Success
      dispatch(loginSuccess(mockUser, mockToken));
      
      // Store token
      if (rememberMe) {
        localStorage.setItem("auth_token", mockToken);
        localStorage.setItem("user_role", userRole);
      } else {
        sessionStorage.setItem("auth_token", mockToken);
        sessionStorage.setItem("user_role", userRole);
      }

      // Redirect based on role
      setTimeout(() => {
        if (userRole === "superadmin") {
          router.push("/admin/dashboard");
        } else {
          router.push("/admin/dashboard");
        }
      }, 500);

    } catch (err) {
      setFailedAttempts((prev) => prev + 1);
      setShake(true);
      setTimeout(() => setShake(false), 500);
      
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An error occurred. Please try again.");
      }
      
      setPassword("");
      setLoading(false);

      if (failedAttempts >= 2) {
        setError("Too many failed attempts. Please try again later.");
      }
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left Panel - Dynamic Information */}
      <div className="relative hidden w-2/5 overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-accent lg:block">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute -left-20 -top-20 h-64 w-64 animate-pulse rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-20 -right-20 h-96 w-96 animate-pulse rounded-full bg-white/10 blur-3xl delay-1000" />
          <div className="absolute left-1/2 top-1/2 h-80 w-80 animate-pulse rounded-full bg-white/5 blur-3xl delay-500" />
        </div>

        {/* Content */}
        <div className="relative z-10 flex h-full flex-col justify-between p-12 text-white">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <Sparkles className="h-8 w-8" />
            <span className="text-2xl font-bold">{tenant?.name || "Admin Portal"}</span>
          </div>

          {/* Welcome Message */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-5xl font-bold leading-tight transition-all duration-500">
                {welcomeMessages[currentMessageIndex]}
              </h1>
              <div className="h-1 w-20 bg-white/50" />
            </div>

            {/* Features */}
            <div className="space-y-4">
              {features.map((feature, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-4 opacity-0 animate-fade-in"
                  style={{ animationDelay: `${idx * 150}ms`, animationFillMode: "forwards" }}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white/20 backdrop-blur-sm">
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <span className="text-lg font-medium">{feature.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Testimonial */}
          <div className="space-y-2">
            <p className="text-lg font-medium">Trusted by 10,000+ organizations worldwide</p>
            <div className="flex gap-4">
              <div className="rounded-lg bg-white/20 px-4 py-2 backdrop-blur-sm">
                <p className="text-sm font-semibold">99.9% Uptime</p>
              </div>
              <div className="rounded-lg bg-white/20 px-4 py-2 backdrop-blur-sm">
                <p className="text-sm font-semibold">ISO 27001 Certified</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex w-full items-center justify-center bg-background p-6 lg:w-3/5">
        <div className={cn("w-full max-w-md space-y-8", shake && "animate-shake")}>
          {/* Mobile Logo */}
          <div className="flex items-center justify-center gap-3 lg:hidden">
            <Sparkles className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold text-foreground">{tenant?.name || "Admin Portal"}</span>
          </div>

          {/* Header */}
          <div className="space-y-2 text-center">
            <h2 className="text-3xl font-bold text-foreground">Sign In to Your Account</h2>
            <div className="mx-auto h-px w-32 bg-border" />
            <p className="text-muted-foreground">Access your Super Admin Dashboard</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 pr-10"
                  disabled={loading}
                  autoFocus
                />
                {emailValid !== null && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {emailValid ? (
                      <CheckCircle className="h-5 w-5 text-success" />
                    ) : (
                      <XCircle className="h-5 w-5 text-destructive" />
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Options Row */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-2 focus:ring-primary"
                />
                <span className="text-sm text-foreground">Remember me</span>
              </label>
              <a href="/forgot-password" className="text-sm text-primary hover:underline">
                Forgot Password?
              </a>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full"
              disabled={loading || !email || !password || !emailValid}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                  <span>Signing In...</span>
                </div>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>

          {/* Divider */}
          {/* <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-background px-4 text-muted-foreground">OR</span>
            </div>
          </div> */}

          {/* Alternative Login Options */}
          {/* <div className="space-y-3">
            <Button variant="outline" className="w-full" type="button">
              <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Sign in with Google
            </Button>
            <Button variant="outline" className="w-full" type="button">
              <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M11.4 24H0V8h11.4v16zm1.2-16h11.4v16H12.6V8zm-1.2-8h11.4v6H11.4V0zM0 0h11.4v6H0V0z"
                />
              </svg>
              Sign in with Microsoft
            </Button>
          </div> */}

          {/* Footer */}
          <div className="space-y-2 text-center text-sm text-muted-foreground">
            {/* <p>Protected by enterprise-grade security</p> */}
            <div className="flex justify-center gap-4">
              <a href="/privacy" className="hover:text-foreground hover:underline">
                Privacy Policy
              </a>
              <span>•</span>
              <a href="/terms" className="hover:text-foreground hover:underline">
                Terms of Service
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
