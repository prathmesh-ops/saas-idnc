import { Button } from "@/components/ui/button";
import { CheckCircle2, List, ShieldCheck, TrendingUp } from "lucide-react";
import Link from "next/link";

const Hero = () => {
  return (
    <section className="relative overflow-hidden py-20 lg:py-32">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-4xl text-center">
          {/* Badge */}
          <div className="relative mb-6 inline-flex items-center justify-center rounded-full p-[2px] bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 animate-rotate-border">
  <div className="rounded-full bg-card px-4 py-2">
    <span className="text-xs font-medium text-primary">
      Solution You Can Trust
    </span>
  </div>
</div>


          {/* Heading */}
          <h1 className="mb-6 text-4xl font-bold leading-tight tracking-tight lg:text-6xl">
            The Universal DNC <br />
            <span className="text-primary">Management Platform</span>
          </h1>

          {/* Subheading */}
          <p className="mb-8 text-lg text-muted-foreground lg:text-xl">
            Verify anywhere — web portal, mobile app, or via API. DataCall&apos;s <br className="hidden lg:block" />
            Universal Protocol gives compliance teams solutions, developers <br className="hidden lg:block" />
            control, and the scrubbing consumers deserve.
          </p>

          {/* CTAs */}
          <div className="mb-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/login">
            <Button size="lg" className="w-full sm:w-auto bg-background/60 hover:bg-background/80 text-black dark:bg-background/60 dark:hover:bg-background/80 dark:text-white border border-border dark:border-border">
              Get Started
            </Button>
            </Link>
          </div>

          {/* Trust Badges */}
          <div className="flex flex-wrap items-center justify-center gap-3 md:gap-4">
            <div className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 px-4 py-2 border border-blue-200 dark:border-blue-800 transition-all hover:shadow-md hover:scale-105">
              <CheckCircle2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span className="text-xs md:text-sm font-medium text-blue-900 dark:text-blue-100">TCPA Compliant (US-CANADA)</span>
            </div>
            <div className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 px-4 py-2 border border-emerald-200 dark:border-emerald-800 transition-all hover:shadow-md hover:scale-105">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-xs md:text-sm font-medium text-emerald-900 dark:text-emerald-100">FCC-FTC Certified</span>
            </div>
            <div className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 px-4 py-2 border border-purple-200 dark:border-purple-800 transition-all hover:shadow-md hover:scale-105">
              <CheckCircle2 className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              <span className="text-xs md:text-sm font-medium text-purple-900 dark:text-purple-100">HIPAA/PCI Association</span>
            </div>
            <div className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 px-4 py-2 border border-amber-200 dark:border-amber-800 transition-all hover:shadow-md hover:scale-105">
              <CheckCircle2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span className="text-xs md:text-sm font-medium text-amber-900 dark:text-amber-100">FPS/SMPS and CANADA</span>
            </div>
          </div>
        </div>

        {/* Dashboard Preview */}
        <div className="mx-auto mt-16 max-w-5xl">
      <div className="group rounded-2xl border border-border bg-gradient-to-br from-card to-card/50 backdrop-blur-sm p-6 shadow-2xl lg:p-8 transition-all duration-500 hover:shadow-[0_0_50px_rgba(255,87,34,0.15)] hover:border-primary/30">
        {/* Browser Header */}
        <div className="mb-6 flex items-center gap-3">
          <div className="flex gap-2">
            <div className="h-3 w-3 rounded-full bg-red-500 transition-all duration-300 hover:scale-125 hover:shadow-[0_0_8px_rgba(239,68,68,0.6)] cursor-pointer"></div>
            <div className="h-3 w-3 rounded-full bg-yellow-500 transition-all duration-300 hover:scale-125 hover:shadow-[0_0_8px_rgba(234,179,8,0.6)] cursor-pointer"></div>
            <div className="h-3 w-3 rounded-full bg-green-500 transition-all duration-300 hover:scale-125 hover:shadow-[0_0_8px_rgba(34,197,94,0.6)] cursor-pointer"></div>
          </div>
          <div className="flex-1 flex items-center justify-center">
            <div className="text-sm font-medium text-muted-foreground px-4 py-1 rounded-full bg-muted/50">
              Dashboard Overview
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Active Contacts */}
          <div className="group/card relative rounded-xl border border-border bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 p-6 transition-all duration-300 hover:scale-[1.03] hover:shadow-xl hover:border-green-400/50 cursor-pointer overflow-hidden">
            {/* Animated background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-green-400/0 via-green-400/5 to-green-400/0 opacity-0 group-hover/card:opacity-100 transition-opacity duration-500"></div>
            
            {/* Glow effect on hover */}
            <div className="absolute -inset-1 bg-gradient-to-r from-green-400 to-emerald-400 rounded-xl opacity-0 group-hover/card:opacity-20 blur-xl transition-all duration-500"></div>
            
            <div className="relative">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
                  <span className="text-sm font-medium text-green-700 dark:text-green-400">Active Pipeline</span>
                </div>
                <TrendingUp className="h-5 w-5 text-green-500 opacity-50 group-hover/card:opacity-100 transition-all duration-300 group-hover/card:scale-110" />
              </div>
              <div className="mb-1 text-5xl font-bold bg-gradient-to-br from-green-600 to-emerald-600 dark:from-green-400 dark:to-emerald-400 bg-clip-text text-transparent transition-all duration-300 group-hover/card:scale-105">
                1,247
              </div>
              <div className="text-sm text-muted-foreground">Active Contacts</div>
              
              {/* Progress bar animation */}
              <div className="mt-3 h-1 w-full bg-green-200 dark:bg-green-900/30 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-green-400 to-emerald-400 rounded-full transition-all duration-700 group-hover/card:w-full" style={{ width: '78%' }}></div>
              </div>
            </div>
          </div>

          {/* Active Lists */}
          <div className="group/card relative rounded-xl border border-border bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 p-6 transition-all duration-300 hover:scale-[1.03] hover:shadow-xl hover:border-blue-400/50 cursor-pointer overflow-hidden">
            {/* Animated background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-400/0 via-blue-400/5 to-blue-400/0 opacity-0 group-hover/card:opacity-100 transition-opacity duration-500"></div>
            
            {/* Glow effect on hover */}
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-xl opacity-0 group-hover/card:opacity-20 blur-xl transition-all duration-500"></div>
            
            <div className="relative">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-blue-500 animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.6)]"></div>
                  <span className="text-sm font-medium text-blue-700 dark:text-blue-400">Lists</span>
                </div>
                <List className="h-5 w-5 text-blue-500 opacity-50 group-hover/card:opacity-100 transition-all duration-300 group-hover/card:scale-110" />
              </div>
              <div className="mb-1 text-5xl font-bold bg-gradient-to-br from-blue-600 to-cyan-600 dark:from-blue-400 dark:to-cyan-400 bg-clip-text text-transparent transition-all duration-300 group-hover/card:scale-105">
                48
              </div>
              <div className="text-sm text-muted-foreground">Active Lists</div>
              
              {/* Progress bar animation */}
              <div className="mt-3 h-1 w-full bg-blue-200 dark:bg-blue-900/30 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full transition-all duration-700 group-hover/card:w-full" style={{ width: '62%' }}></div>
              </div>
            </div>
          </div>

          {/* Compliance Rate */}
          <div className="group/card relative rounded-xl border border-border bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20 p-6 transition-all duration-300 hover:scale-[1.03] hover:shadow-xl hover:border-primary/50 cursor-pointer overflow-hidden">
            {/* Animated background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/0 via-primary/5 to-primary/0 opacity-0 group-hover/card:opacity-100 transition-opacity duration-500"></div>
            
            {/* Glow effect on hover */}
            <div className="absolute -inset-1 bg-gradient-to-r from-primary to-red-400 rounded-xl opacity-0 group-hover/card:opacity-20 blur-xl transition-all duration-500"></div>
            
            <div className="relative">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(255,87,34,0.6)]"></div>
                  <span className="text-sm font-medium text-primary">Compliance Ratio</span>
                </div>
                <ShieldCheck className="h-5 w-5 text-primary opacity-50 group-hover/card:opacity-100 transition-all duration-300 group-hover/card:scale-110" />
              </div>
              <div className="mb-1 text-5xl font-bold bg-gradient-to-br from-primary to-red-500 bg-clip-text text-transparent transition-all duration-300 group-hover/card:scale-105">
                100%
              </div>
              <div className="text-sm text-muted-foreground">Compliance Rate</div>
              
              {/* Progress bar animation - full width for 100% */}
              <div className="mt-3 h-1 w-full bg-orange-200 dark:bg-orange-900/30 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-primary to-red-400 rounded-full w-full shadow-[0_0_8px_rgba(255,87,34,0.4)]"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
      </div>
    </section>
  );
};

export default Hero;
