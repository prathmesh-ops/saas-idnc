import { Database, Network, LineChart, Lock, Bell, Shield } from "lucide-react";

const Features = () => {
  const features = [
    {
      icon: Database,
      title: "TCPA Compliance",
      description:
        "Comprehensive coverage for all federal regulations and state-level DNC laws.",
      gradient: "from-blue-500 to-cyan-500",
      bgGradient: "from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30",
      iconBg: "bg-blue-100 dark:bg-blue-900/30",
    },
    {
      icon: Network,
      title: "Multi-Tenant Architecture",
      description:
        "Separate metadata and client segregations with environment-level isolation.",
      gradient: "from-purple-500 to-pink-500",
      bgGradient: "from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30",
      iconBg: "bg-purple-100 dark:bg-purple-900/30",
    },
    {
      icon: LineChart,
      title: "Advanced Analytics",
      description:
        "Real-time reporting and analytics tracking for complete visibility.",
      gradient: "from-emerald-500 to-teal-500",
      bgGradient: "from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30",
      iconBg: "bg-emerald-100 dark:bg-emerald-900/30",
    },
    {
      icon: Lock,
      title: "Mobile & Web Access",
      description:
        "Cloud-based access available from anywhere on web, mobile, and via API.",
      gradient: "from-amber-500 to-orange-500",
      bgGradient: "from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30",
      iconBg: "bg-amber-100 dark:bg-amber-900/30",
    },
    {
      icon: Bell,
      title: "Instant Verification",
      description:
        "Immediate verification results with API and webhook notifications.",
      gradient: "from-rose-500 to-red-500",
      bgGradient: "from-rose-50 to-red-50 dark:from-rose-950/30 dark:to-red-950/30",
      iconBg: "bg-rose-100 dark:bg-rose-900/30",
    },
    {
      icon: Shield,
      title: "Enterprise Security",
      description:
        "Bank-level encryption and security with SOC 2 Type II compliance.",
      gradient: "from-indigo-500 to-violet-500",
      bgGradient: "from-indigo-50 to-violet-50 dark:from-indigo-950/30 dark:to-violet-950/30",
      iconBg: "bg-indigo-100 dark:bg-indigo-900/30",
    },
  ];

  return (
    <section className="py-20 lg:py-32 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent pointer-events-none" />
      
      <div className="container mx-auto px-4 relative">
        {/* Section Header */}
        <div className="mb-16 text-center">
          <div className="inline-block mb-4 px-4 py-1.5 rounded-full bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20">
            <span className="text-sm font-semibold text-primary">Features</span>
          </div>
          <h2 className="mb-6 text-4xl font-bold lg:text-6xl bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text">
            Everything you need for{" "}
            <span className="bg-gradient-to-r from-primary via-primary to-primary/80 bg-clip-text text-transparent">
              compliance
            </span>
          </h2>
          <p className="mx-auto max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Comprehensive DNC scrubbing, real-time verification, and audit-ready compliance
            reports. Perfect for contact centers.
          </p>
        </div>

        {/* Features Grid */}
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className={`group relative rounded-2xl bg-gradient-to-br ${feature.bgGradient} p-[1px] transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl`}
              >
                <div className="relative h-full rounded-2xl bg-card/80 backdrop-blur-sm p-8">
                  {/* Gradient accent line */}
                  <div className={`absolute top-0 left-0 right-0 h-1 rounded-t-2xl bg-gradient-to-r ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                  
                  {/* Icon container */}
                  <div className={`mb-5 inline-flex rounded-xl ${feature.iconBg} p-3.5 ring-1 ring-black/5 dark:ring-white/10 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                    <Icon className={`h-7 w-7 bg-gradient-to-br ${feature.gradient} bg-clip-text`}  />
                  </div>
                  
                  {/* Content */}
                  <h3 className="mb-3 text-xl font-bold tracking-tight">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                  
                  {/* Hover arrow indicator */}
                  <div className="mt-4 flex items-center gap-2 text-sm font-medium text-primary opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                    <span>Learn more</span>
                    <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 text-center">
          <p className="text-sm text-muted-foreground">
            Trusted by leading contact centers worldwide
          </p>
        </div>
      </div>
    </section>
  );
};

export default Features;