"use client";

import { useEffect, useState } from "react";
import { AgentLayout } from "@/components/agent/AgentLayout";
import { useComplianceGuard } from "@/hooks/useComplianceGuard";
import { User, Mail, Phone, Shield, Calendar, BadgeCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface UserProfile {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  role_code: string;
  role_name: string;
  organization_id: number;
  status?: string;
}

export default function AgentProfilePage() {
  // Enforce compliance check - redirect if pending compliances
  useComplianceGuard();

  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        setUser(JSON.parse(userStr));
      } catch (e) {
        console.error("Failed to parse user data", e);
      }
    }
  }, []);

  if (!user) {
    return (
      <AgentLayout
        title="My Profile"
        subtitle="Manage your personal information"
        activeView="profile"
      >
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1F56A3]"></div>
        </div>
      </AgentLayout>
    );
  }

  return (
    <AgentLayout
      title="My Profile"
      subtitle="Manage your personal information"
      activeView="profile"
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Profile Header Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-[#192B42] to-[#1F56A3] h-32 relative">
            <div className="absolute -bottom-12 left-8">
              <div className="w-24 h-24 bg-white rounded-full p-1 shadow-lg">
                <div className="w-full h-full bg-slate-100 rounded-full flex items-center justify-center text-[#1F56A3]">
                  <User className="w-10 h-10" />
                </div>
              </div>
            </div>
          </div>
          <div className="pt-16 pb-6 px-8">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  {user.first_name} {user.last_name}
                </h1>
                <div className="flex items-center gap-2 mt-1 text-slate-500">
                  <BadgeCheck className="w-4 h-4 text-[#FFC20E]" />
                  <span className="text-sm font-medium">{user.role_name}</span>
                </div>
              </div>
              <div className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm font-medium border border-green-200">
                Active
              </div>
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Contact Information */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-lg font-medium text-slate-900 flex items-center gap-2">
                <Mail className="w-5 h-5 text-[#1F56A3]" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Email Address</label>
                <div className="mt-1 text-slate-900 font-medium flex items-center gap-2">
                  {user.email}
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Phone Number</label>
                <div className="mt-1 text-slate-900 font-medium flex items-center gap-2">
                  {user.phone || "Not provided"}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account Details */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-lg font-medium text-slate-900 flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#1F56A3]" />
                Account Details
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</label>
                <p className="mt-1 text-slate-900 font-medium">{user.role_name} ({user.role_code})</p>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Organization ID</label>
                <p className="mt-1 text-slate-900 font-medium">#{user.organization_id}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AgentLayout>
  );
}
