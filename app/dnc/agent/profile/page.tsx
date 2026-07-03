"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AgentLayout } from "@/components/agent/AgentLayout";
import { useComplianceGuard } from "@/hooks/useComplianceGuard";
import { User, Mail, Phone, Shield, Calendar, BadgeCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import dncAgentsService from "@/services/dncAgentsService";
import api from "@/services/api";
import { toast } from "react-toastify";
import { usePermissions } from "@/contexts/PermissionContext";
import { formatRoleDisplayName } from "@/lib/utils/roleDisplay";
import { isValidTenDigitPhone } from "@/lib/utils/validation";
import { UserAvatar } from "@/components/common/UserAvatar";
import { ProfilePictureUpload } from "@/components/common/ProfilePictureUpload";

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
  profile_picture?: string | null;
}

export default function AgentProfilePage() {
  // Enforce compliance check - redirect if pending compliances
  useComplianceGuard();

  const [user, setUser] = useState<UserProfile | null>(null);
  const router = useRouter();
  const { hasPermission, loading: permissionsLoading } = usePermissions();

  const canResetPassword = hasPermission("dnc_agents", "reset_password");

  const [isEditing, setIsEditing] = useState(false);
  const [isEditingPicture, setIsEditingPicture] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    phone: "",
  });
  const [phoneError, setPhoneError] = useState("");

  useEffect(() => {
    if (permissionsLoading) return;
    if (!hasPermission("dnc_agents", "view_own_profile")) {
      router.replace("/dnc/agent/no-access");
      return;
    }

    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const parsed = JSON.parse(userStr);
        setUser(parsed);
        setForm({
          first_name: parsed.first_name || "",
          last_name: parsed.last_name || "",
          phone: parsed.phone || "",
        });
      } catch (e) {
        console.error("Failed to parse user data", e);
      }
    }
  }, [hasPermission, permissionsLoading, router]);

  const handlePhoneChange = (value: string) => {
    let digits = value.replace(/\D/g, "").slice(0, 10);
    if (digits.length > 6) {
      digits = `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
    } else if (digits.length > 3) {
      digits = `${digits.slice(0, 3)}-${digits.slice(3)}`;
    }
    setForm((p) => ({ ...p, phone: digits }));
    if (phoneError) setPhoneError("");
  };

  const handleProfilePictureUpdate = (newUrl: string | null) => {
    if (user) {
      const updatedUser = { ...user, profile_picture: newUrl };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };
  const handleSave = async () => {
    if (!user) return;

    const firstName = form.first_name.trim();
    const lastName = form.last_name.trim();
    const phone = form.phone.trim();

    if (!firstName || !lastName) {
      toast.error("First name and last name are required");
      return;
    }

    if (!phone || !isValidTenDigitPhone(phone)) {
      setPhoneError("Enter a valid 10-digit phone number");
      return;
    }

    try {
      setSaving(true);

      // Agents often don't have access to admin-style /agents/:id updates.
      // Prefer updating the currently authenticated user's profile.
      let result: any;
      try {
        result = await api.patch("/auth/me", {
          first_name: firstName,
          last_name: lastName,
          phone,
        });
      } catch (e) {
        // Fallback to existing agent update call if backend doesn't support /auth/me
        result = await dncAgentsService.updateAgent(user.id, {
          agentName: `${firstName} ${lastName}`,
          phone,
        });
      }

      const updatedUser: UserProfile = {
        ...user,
        first_name: result?.first_name ?? result?.user?.first_name ?? firstName,
        last_name: result?.last_name ?? result?.user?.last_name ?? lastName,
        phone: result?.phone ?? result?.user?.phone ?? phone,
        profile_picture: user.profile_picture,
      };

      localStorage.setItem("user", JSON.stringify(updatedUser));
      setUser(updatedUser);
      setIsEditing(false);
      toast.success("Profile updated successfully");
    } catch (error: any) {
      console.error("Failed to update profile:", error);
      toast.error(error?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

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

  const displayRole = formatRoleDisplayName(user.role_code, user.role_name, "Agent");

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
              {isEditingPicture ? (
                <div className="w-24 h-24 bg-white rounded-full p-1 shadow-lg">
                  <ProfilePictureUpload
                    currentProfilePicture={user.profile_picture}
                    firstName={user.first_name}
                    lastName={user.last_name}
                    onUpdate={handleProfilePictureUpdate}
                    isAgent={true}
                    agentId={user.id}
                    size="xl"
                  />
                </div>
              ) : (
                <div className="w-24 h-24 bg-white rounded-full p-1 shadow-lg">
                  <UserAvatar
                    firstName={user.first_name}
                    lastName={user.last_name}
                    profilePicture={user.profile_picture}
                    size="xl"
                    className="w-full h-full text-2xl"
                  />
                </div>
              )}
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
                  <span className="text-sm font-medium">{displayRole}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm font-medium border border-green-200">
                  Active
                </div>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsEditing((v) => !v);
                    setForm({
                      first_name: user.first_name || "",
                      last_name: user.last_name || "",
                      phone: user.phone || "",
                    });
                  }}
                >
                  {isEditing ? "Cancel" : "Edit Information"}
                </Button>
                <Button
                  variant="outline"
                  disabled={isEditing}
                  onClick={() => setIsEditingPicture(!isEditingPicture)}
                >
                  {isEditingPicture ? 'Done' : 'Change Picture'}
                </Button>
                {canResetPassword && (
                  <Button
                    variant="outline"
                    disabled={isEditing || isEditingPicture}
                    onClick={() => router.push("/dnc/change-password")}
                  >
                    Reset Password
                  </Button>
                )}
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
                {isEditing ? (
                  <>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => handlePhoneChange(e.target.value)}
                      className={`mt-1 w-full px-3 py-2 border rounded-lg bg-white ${
                        phoneError ? "border-red-300 bg-red-50" : "border-slate-300"
                      }`}
                      placeholder="Enter phone number"
                      maxLength={12}
                    />
                    {phoneError && (
                      <p className="text-red-600 text-xs mt-1.5 flex items-center gap-1">
                        {phoneError}
                      </p>
                    )}
                  </>
                ) : (
                  <div className="mt-1 text-slate-900 font-medium flex items-center gap-2">
                    {user.phone || "Not provided"}
                  </div>
                )}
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
              {isEditing && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">First Name</label>
                      <input
                        value={form.first_name}
                        onChange={(e) => setForm((p) => ({ ...p, first_name: e.target.value }))}
                        className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                        placeholder="First name"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Last Name</label>
                      <input
                        value={form.last_name}
                        onChange={(e) => setForm((p) => ({ ...p, last_name: e.target.value }))}
                        className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                        placeholder="Last name"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handleSave} disabled={saving}>
                      {saving ? "Saving..." : "Save Changes"}
                    </Button>
                  </div>
                </div>
              )}
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</label>
                <p className="mt-1 text-slate-900 font-medium">{displayRole}</p>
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
