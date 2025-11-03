"use client";

import { useState } from "react";
import { Bell, User, LogOut, Settings, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/store";
import { logout } from "@/store/actions/authActions";
import { cn } from "@/lib/utils";

export function TopNavbar() {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
    window.location.href = "/login";
  };

  const notifications = [
    { id: 1, text: "New organization created", time: "5m ago", unread: true },
    { id: 2, text: "Role permissions updated", time: "1h ago", unread: true },
    { id: 3, text: "User activity detected", time: "2h ago", unread: false },
  ];

  return (
    <header className="fixed left-64 right-0 top-0 z-30 h-16 border-b border-border bg-background">
      <div className="flex h-full items-center justify-between px-6">
        {/* Search or breadcrumb can go here */}
        <div className="flex-1">
          <h1 className="text-lg font-semibold text-foreground">Super Admin Panel</h1>
        </div>

        {/* Right side actions */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative !hover:bg-accent/20 !hover:text-accent-foreground"
            >
              <Bell className="h-5 w-5" />
              {notifications.some((n) => n.unread) && (
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full !bg-destructive !hover:bg-destructive/80" />
              )}
            </Button>

            {showNotifications && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowNotifications(false)}
                />
                <div className="absolute right-0 top-12 z-50 w-80 rounded-lg border border-border bg-card shadow-lg">
                  <div className="border-b border-border p-4">
                    <h3 className="font-semibold text-foreground">Notifications</h3>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={cn(
                          "border-b border-border p-4 hover:bg-accent/20",
                          notification.unread && "bg-muted/50"
                        )}
                      >
                        <p className="text-sm text-foreground">{notification.text}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{notification.time}</p>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-border p-2">
                    <Button variant="ghost" className="w-full text-sm">
                      View All Notifications
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Profile Dropdown */}
          <div className="relative">
            <Button
              variant="ghost"
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-2"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <User className="h-4 w-4" />
              </div>
              <div className="hidden text-left md:block">
                <p className="text-sm font-medium text-foreground">
                  {user?.name || "Admin User"}
                </p>
                <p className="text-xs text-muted-foreground">{user?.role || "Super Admin"}</p>
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </Button>

            {showProfileMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowProfileMenu(false)}
                />
                <div className="absolute right-0 top-12 z-50 w-56 rounded-lg border border-border bg-card shadow-lg">
                  <div className="border-b border-border p-4">
                    <p className="font-medium text-foreground">{user?.name || "Admin User"}</p>
                    <p className="text-sm text-muted-foreground">{user?.email || "admin@example.com"}</p>
                  </div>
                  <div className="p-2">
                    <button
                      className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-foreground hover:bg-accent/20"
                    >
                      <Settings className="h-4 w-4" />
                      Settings
                    </button>
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-destructive hover:bg-accent/20"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
