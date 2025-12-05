"use client";

import { useState, useEffect } from "react";
import { Bell, User, LogOut, Settings, ChevronDown, Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/store";
import { logout } from "@/store/actions/authActions";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

export function TopNavbar() {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const router=useRouter();
console.log(user,"user");
const userInfo=typeof window !== "undefined" ? JSON.parse(localStorage.getItem("user") || "{}") : null;
console.log(userInfo,"userInfo");
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as "light" | "dark" || "light";
    setTheme(savedTheme);
    document.documentElement.classList.toggle("dark", savedTheme === "dark");
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
  };

  const handleLogout = () => {
    // dispatch(logout());
    router.push("/");
    localStorage.clear();
    sessionStorage.clear();
  };

  const notifications = [
    { id: 1, text: "New organization created", time: "5m ago", unread: true },
    { id: 2, text: "Role permissions updated", time: "1h ago", unread: true },
    { id: 3, text: "User activity detected", time: "2h ago", unread: false },
  ];

  return (
    <header className="fixed left-0 md:left-64 right-0 top-0 z-30 h-16 border-b border-border bg-background">
      <div className="flex h-full items-center justify-between px-3 md:px-6">
        {/* Search or breadcrumb can go here */}
        <div className="flex-1">
          <h1 className="text-base md:text-lg font-semibold text-foreground">Super Admin Panel</h1>
        </div>

        {/* Right side actions */}
        <div className="flex items-center gap-2 md:gap-4">
          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="hover:bg-accent/20"
            title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          >
            {theme === "light" ? (
              <Moon className="h-5 w-5" />
            ) : (
              <Sun className="h-5 w-5" />
            )}
          </Button>

          {/* Notifications */}
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative hover:bg-accent/20"
            >
              <Bell className="h-5 w-5" />
              {notifications.some((n) => n.unread) && (
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-destructive" />
              )}
            </Button>

            {showNotifications && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowNotifications(false)}
                />
                <div className="absolute right-0 top-12 z-50 w-72 md:w-80 rounded-lg border border-border bg-card shadow-lg">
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
                  {userInfo ? `${userInfo.first_name} ${userInfo.last_name}` : "Admin User"}
                </p>
                <p className="text-xs text-muted-foreground">{userInfo?.role_name || "Super Admin"}</p>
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
                    <p className="font-medium text-foreground">
                      {userInfo ? `${userInfo?.first_name} ${userInfo?.last_name}` : "Admin User"}
                    </p>
                    <p className="text-sm text-muted-foreground">{userInfo?.email || "admin@example.com"}</p>
                  </div>
                  <div className="p-2">
                   
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-destructive hover:bg-accent/20 dark:text-white"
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
