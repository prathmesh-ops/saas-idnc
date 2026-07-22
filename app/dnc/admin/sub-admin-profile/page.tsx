"use client";

import { useEffect, useState } from "react";
import { User, Mail, Shield, Building, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { AdminSidebar } from "@/components/admin-sidebar";
import { AdminPageLoader } from "@/components/admin/AdminPageLoader";
import authService from "@/services/authService";
import { User as UserType } from "@/store/actions/authActions";
import { format } from "@/lib/utils/dateUtils";
import { formatRoleDisplayName } from "@/lib/utils/roleDisplay";
import { UserAvatar } from "@/components/common/UserAvatar";
import { ProfilePictureUpload } from "@/components/common/ProfilePictureUpload";
import { Button } from "@/components/ui/button";

export default function SubAdminProfilePage() {
  const [user, setUser] = useState<UserType | null>(null);
  const [isEditingPicture, setIsEditingPicture] = useState(false);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);
  }, []);

  const handleProfilePictureUpdate = (newUrl: string | null) => {
    if (user) {
      const updatedUser = { ...user, profile_picture: newUrl };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  if (!user) {
    return <AdminPageLoader message="Loading profile..." />;
  }

  const roleName = formatRoleDisplayName(
    user.role_code,
    user.role_name,
    "Sub-Admin"
  );

  return (
    <DashboardLayout
      title="Sub-Admin Profile"
      subtitle="View and manage your account details"
      sidebar={<AdminSidebar activeView="profile" />}
    >
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header Section */}
        <div className="relative overflow-hidden bg-gradient-to-r from-[#192B42] to-[#1F56A3] rounded-3xl p-8 sm:p-12 shadow-2xl">
          <div className="relative z-10 flex flex-col sm:flex-row items-center gap-8">
            {isEditingPicture ? (
              <ProfilePictureUpload
                currentProfilePicture={user.profile_picture}
                firstName={user.first_name}
                lastName={user.last_name}
                onUpdate={handleProfilePictureUpdate}
                size="xl"
              />
            ) : (
              <UserAvatar
                firstName={user.first_name}
                lastName={user.last_name}
                profilePicture={user.profile_picture}
                size="xl"
                className="w-32 h-32 text-5xl"
              />
            )}
            <div className="text-center sm:text-left space-y-2">
              <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
                {user.first_name} {user.last_name}
              </h1>
              <div className="flex flex-wrap justify-center sm:justify-start items-center gap-3">
                <span className="px-4 py-1.5 bg-white/20 backdrop-blur-sm rounded-full text-white text-sm font-medium border border-white/10">
                  {roleName}
                </span>
                <span className="flex items-center gap-2 text-white/80 text-sm">
                  <Mail className="w-4 h-4" />
                  {user.email}
                </span>
              </div>
              <div className="mt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditingPicture(!isEditingPicture)}
                  className="bg-white/10 text-white border-white/20 hover:bg-white/20"
                >
                  {isEditingPicture ? 'Done' : 'Change Profile Picture'}
                </Button>
              </div>
            </div>
          </div>

          {/* Decorative Elements */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-white/5 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[#FFC20E]/10 rounded-full blur-3xl" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Account Information */}
          <section className="bg-card border rounded-3xl p-8 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-2xl">
                <User className="w-6 h-6 text-[#1F56A3]" />
              </div>
              <h2 className="text-xl font-bold text-foreground">Account Information</h2>
            </div>

            <div className="space-y-6">
              <InfoRow label="Full Name" value={`${user.first_name} ${user.last_name}`} />
              <InfoRow label="Email Address" value={user.email} />
              <InfoRow label="Role" value={roleName || "N/A"} icon={<Shield className="w-4 h-4" />} />
              <InfoRow label="User ID" value={`ID-${user.id}`} />
            </div>
          </section>

          {/* Status & Organization */}
          <section className="bg-card border rounded-3xl p-8 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-3 bg-amber-100 dark:bg-amber-900/30 rounded-2xl">
                <Building className="w-6 h-6 text-[#FFC20E]" />
              </div>
              <h2 className="text-xl font-bold text-foreground">Organization & Status</h2>
            </div>

            <div className="space-y-6">
              <InfoRow
                label="Account Status"
                value={user.is_active ? "Active" : "Inactive"}
                badge={user.is_active ? "success" : "error"}
              />
              <InfoRow
                label="Verification"
                value={user.is_verified ? "Verified" : "Unverified"}
                badge={user.is_verified ? "success" : "warning"}
              />
              <InfoRow
                label="Organization ID"
                value={user.organization_id?.toString() || "No Organization"}
              />
              {user.created_at && (
                <InfoRow
                  label="Member Since"
                  value={format(new Date(user.created_at), "MMMM dd, yyyy")}
                  icon={<Clock className="w-4 h-4" />}
                />
              )}
            </div>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}

function InfoRow({ label, value, icon, badge }: { label: string; value: string; icon?: React.ReactNode; badge?: "success" | "warning" | "error" }) {
  return (
    <div className="flex flex-col space-y-1.5 pt-4 border-t first:border-t-0 first:pt-0">
      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">{label}</span>
      <div className="flex items-center gap-2">
        {icon && <span className="text-muted-foreground">{icon}</span>}
        {badge ? (
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ring-1 ring-inset ${badge === "success"
              ? "bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-900/30 dark:text-green-400"
              : badge === "warning"
                ? "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-900/30 dark:text-amber-400"
                : "bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-900/30 dark:text-red-400"
            }`}>
            {badge === "success" && <CheckCircle2 className="w-3.5 h-3.5 mr-1" />}
            {badge === "error" && <AlertCircle className="w-3.5 h-3.5 mr-1" />}
            {value}
          </span>
        ) : (
          <span className="text-lg font-medium text-foreground">{value}</span>
        )}
      </div>
    </div>
  );
}
