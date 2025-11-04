"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import ModernLoginLayout from "@/components/auth/ModernLoginLayout";

export default function DNCLoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (email: string, password: string, rememberMe: boolean) => {
    setLoading(true);
    setError("");

    try {
      // Mock authentication
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Determine role based on email
      let userRole = "agent";
      
      if (email.toLowerCase().includes("admin")) {
        userRole = "admin";
      }

      // Store auth data
      sessionStorage.setItem("auth_token", "mock_token_" + Date.now());
      sessionStorage.setItem("user_role", userRole);
      sessionStorage.setItem("user_email", email);
      
      if (rememberMe) {
        localStorage.setItem("remember_me", "true");
      }

      toast.success("Login successful");

      // Redirect based on role
      if (userRole === "admin") {
        router.push("/admin");
      } else {
        router.push("/agent");
      }

    } catch (err) {
      const errorMessage = "Login failed. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModernLoginLayout
      onSubmit={handleSubmit}
      loading={loading}
      error={error}
      title="Sign in to your Account"
      showForgotPassword={false}
      showCreateAccount={false}
      illustrationSide="right"
    />
  );
}
