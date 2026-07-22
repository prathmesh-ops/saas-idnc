"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, ArrowLeft, Shield, TrendingUp, Users, Zap, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDispatch } from "react-redux";
import { loginSuccess, setAuthLoading, setAuthError } from "@/store/actions/authActions";
import { useTenant } from "@/app/tenant/TenantContext";
import { cn } from "@/lib/utils";
import authService from "@/services/authService";
import permissionService from "@/services/permissionService";
import { toast } from "react-toastify";

const welcomeMessages = [
  "Welcome Back",
  "Secure Access Portal",
  "Enterprise Admin Dashboard",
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
  const [passwordInputFocused, setPasswordInputFocused] = useState(false);

  // Refs for auto-focus
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  // Rotating welcome messages
  useEffect(() => {
    setCurrentMessageIndex((prev) => (prev + 1) % welcomeMessages.length);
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

    // Clear previous error
    setError("");

    // Validate email first
    if (!email) {
      setError("Please enter your email address");
      emailRef.current?.focus();
      return;
    }

    if (!emailValid) {
      setError("Please enter a valid email address");
      emailRef.current?.focus();
      return;
    }

    // Validate password
    if (!password) {
      setError("Please enter your password");
      passwordRef.current?.focus();
      return;
    }

    setLoading(true);
    dispatch(setAuthLoading(true));

    try {
      // Call real API
      const response = await authService.login({ email, password });

      const { user, access_token, refresh_token, expires_in, user_accepted_all_terms, pending_terms_count } = response;

      // Mandatory password change before any other post-login flow
      if (user?.reset_password_required) {
        dispatch(loginSuccess(user, access_token, refresh_token, expires_in));
        dispatch(setAuthError(null));
        toast.info("Please change your temporary password to continue.");
        localStorage.setItem("compliance_popup_suppressed", "true");
        window.location.href = "/dnc/change-password";
        return;
      }

      // Dispatch login success to Redux
      dispatch(loginSuccess(user, access_token, refresh_token, expires_in));

      // Clear error state
      dispatch(setAuthError(null));

      // Store compliance status in localStorage
      localStorage.setItem('user_accepted_all_terms', user_accepted_all_terms?.toString() || 'true');
      localStorage.setItem('pending_terms_count', pending_terms_count?.toString() || '0');

      // Check compliance status BEFORE permission check
      // If user has pending terms, redirect to terms acceptance page
      if (user_accepted_all_terms === false && pending_terms_count > 0) {
        // Suppress compliance popup since we're redirecting to compliance page
        localStorage.setItem('compliance_popup_suppressed', 'true');

        toast.info(`You have ${pending_terms_count} pending compliance term${pending_terms_count > 1 ? 's' : ''} to accept.`);
        router.push('/dnc/agent/terms-acceptance');
        setLoading(false);
        dispatch(setAuthLoading(false));
        return;
      }

      // Redirect based on role
      // Check permissions for non-super-admin users to prevent broken dashboard access for unauthorized agents
      // Super admins and Org admins bypass this check as they usually have full access
      if (
        user.role_code !== "super_admin" &&
        user.role_code !== "organization_admin" &&
        user.role_code !== "organization_subadmin"
      ) {
        try {
          // Fetch permissions for the logged-in user
          const permResponse = await permissionService.getCurrentUserPermissions();
          const permissions = permResponse.permissions;

          // Check if user has ANY permissions assigned
          // If the permissions object is empty or null, they shouldn't access the dashboard
          const hasPermissions = permissions && Object.keys(permissions).length > 0;

          if (!hasPermissions) {
            throw new Error("Access Denied: No permissions assigned to your account. Please contact your administrator.");
          }
        } catch (permError: any) {
          console.error("Permission check failed:", permError);

          // If it's our specific access denied error, relay it
          // Otherwise generic message
          const errorMessage = permError.message || "Failed to verify permissions.";

          // Clear session since login invalid
          authService.clearAuthData();

          setError(errorMessage);
          dispatch(setAuthError(errorMessage));
          setLoading(false);
          dispatch(setAuthLoading(false));
          return;
        }
      }

      toast.success("Login successful");
      if (user.role_code === "super_admin" || user.role_code==="organization_subadmin") {
        router.push("/admin/dashboard");
      } else if (user.organization_id) {
        router.push("/dnc/dashboard");
      } else {
        router.push("/admin/dashboard");
      }


    } catch (err) {
      setFailedAttempts((prev) => prev + 1);
      setShake(true);
      setTimeout(() => setShake(false), 100);

      const errorMessage = err instanceof Error ? err.message : "An error occurred. Please try again.";
      setError(errorMessage);
      dispatch(setAuthError(errorMessage));

      setPassword("");
      setLoading(false);
      dispatch(setAuthLoading(false));

      if (failedAttempts >= 2) {
        setError("Too many failed attempts. Please try again later.");
      }

      // Focus on password field after failed login
      passwordRef.current?.focus();
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left Panel - Dynamic Information */}
      <div className="relative hidden w-2/5 overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 lg:block">
        {/* Subtle Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)',
            backgroundSize: '50px 50px'
          }} />
        </div>

        {/* Content */}
        <div className="relative z-10 flex h-full flex-col justify-between p-12 text-white">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 backdrop-blur-sm">
              <Shield className="h-6 w-6" />
            </div>
            <span className="text-2xl font-semibold tracking-tight">DNC Shield</span>
          </div>

          {/* Welcome Message */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl font-semibold leading-tight tracking-tight transition-all duration-500 text-white">
                {welcomeMessages[currentMessageIndex]}
              </h1>
              <div className="h-0.5 w-16 bg-white/30" />
            </div>

            {/* Features */}
            <div className="space-y-3">
              {features.map((feature, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 opacity-0 animate-fade-in"
                  style={{ animationDelay: `${idx * 150}ms`, animationFillMode: "forwards" }}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-white/10 backdrop-blur-sm">
                    <feature.icon className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-medium text-white/90">{feature.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Info */}
          <div className="space-y-3">
            <p className="text-sm font-medium text-white/70">Trusted by organizations worldwide</p>
            <div className="flex gap-3">
              <div className="rounded-md bg-white/10 px-3 py-1.5 backdrop-blur-sm">
                <p className="text-xs font-medium">99.9% Uptime</p>
              </div>
              <div className="rounded-md bg-white/10 px-3 py-1.5 backdrop-blur-sm">
                <p className="text-xs font-medium">ISO 27001 Certified</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex w-full items-center justify-center bg-background p-6 lg:w-3/5">
        <div className={cn("w-full max-w-md space-y-8", shake && "animate-shake")}>
          {/* Back Button */}
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          {/* Mobile Logo */}
          <div className="flex items-center justify-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-semibold text-foreground">{tenant?.name || "Admin Portal"}</span>
          </div>

          {/* Header */}
          <div className="space-y-2 text-center">
            <h2 className="text-2xl font-semibold text-foreground">Sign In</h2>
            <p className="text-sm text-muted-foreground">Enter your credentials to access your account</p>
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
                  ref={emailRef}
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
                  ref={passwordRef}
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setPasswordInputFocused(true)}
                  onBlur={() => setPasswordInputFocused(false)}
                  className="pl-10 pr-10"
                  disabled={loading}
                />
                {(passwordInputFocused || password) && (
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                )}
              </div>
            </div>

            {/* Options Row */}
            <div className="flex items-center justify-end">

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

          {/* Footer */}
          <div className="space-y-2 text-center text-sm text-muted-foreground">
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