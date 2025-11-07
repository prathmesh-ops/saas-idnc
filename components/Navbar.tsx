import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";

const Navbar = () => {
  return (
    <nav className="bg-gradient-to-r from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-950 backdrop-blur-sm border-b border-gray-200/50 dark:border-gray-800/50">
      <div className="container mx-auto px-4">
        <div className="flex h-20 items-center justify-between animate-in fade-in duration-700">
          {/* Logo */}
          <div className="flex items-center animate-in slide-in-from-left duration-500">
            <span className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight hover:scale-105 transition-transform duration-300 cursor-pointer">
              DNC Shield
            </span>
          </div>

          {/* Navigation */}
          <div className="hidden md:flex items-center gap-8 animate-in fade-in duration-700 delay-200">
            <button className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-all duration-300 hover:-translate-y-0.5 group">
              Product
              <ChevronDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
            </button>
            <button className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-all duration-300 hover:-translate-y-0.5 group">
              Template
              <ChevronDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
            </button>
          </div>

          {/* CTA Buttons */}
          <div className="flex items-center gap-3 animate-in slide-in-from-right duration-500">
            <div className="hover:scale-110 transition-transform duration-300">
              <ThemeToggle/>
            </div>
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-gray-700 dark:text-gray-300 hover:scale-105 transition-all duration-300 hover:shadow-md">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;