"use client"
import { useEffect, useState } from "react";

const StatsBar = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const customers = [
    { name: "CallTech Solutions", icon: "📞", gradient: "from-blue-200 via-cyan-200 to-teal-200 dark:from-blue-50 dark:via-cyan-50 dark:to-teal-50" },
    { name: "Compliance AI", icon: "✅", gradient: "from-emerald-200 via-teal-200 to-cyan-200 dark:from-emerald-50 dark:via-teal-50 dark:to-cyan-50" },
    { name: "TelecomPro", icon: "🌐", gradient: "from-purple-200 via-pink-200 to-rose-200 dark:from-purple-50 dark:via-pink-50 dark:to-rose-50" },
    { name: "Legal Nexus", icon: "⚖️", gradient: "from-indigo-200 via-purple-200 to-pink-200 dark:from-indigo-50 dark:via-purple-50 dark:to-pink-50" },
    { name: "DNC Guard", icon: "🛡️", gradient: "from-orange-200 via-red-200 to-pink-200 dark:from-orange-50 dark:via-red-50 dark:to-pink-50" },
    { name: "VoiceFlow", icon: "🎙️", gradient: "from-violet-200 via-fuchsia-200 to-pink-200 dark:from-violet-50 dark:via-fuchsia-50 dark:to-pink-50" },
    { name: "Enforce Analytics", icon: "📊", gradient: "from-cyan-200 via-blue-200 to-indigo-200 dark:from-cyan-50 dark:via-blue-50 dark:to-indigo-50" },
    { name: "RegTech Pro", icon: "🎯", gradient: "from-green-200 via-emerald-200 to-teal-200 dark:from-green-50 dark:via-emerald-50 dark:to-teal-50" },
  ];

  return (
    <section className="relative bg-gradient-to-b from-background via-background to-muted/20 dark:from-background dark:via-background dark:to-card py-20 md:py-32 border-b border-border overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary/10 dark:bg-primary/5 rounded-full blur-3xl animate-glow-pulse"></div>
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-accent/10 dark:bg-accent/5 rounded-full blur-3xl animate-glow-pulse" style={{ animationDelay: "1.5s" }}></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-primary/5 to-accent/5 rounded-full blur-3xl animate-float"></div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header Section */}
        <div className={`text-center mb-16 md:mb-20 transition-all duration-1000 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"}`}>
          <div className="inline-flex items-center gap-2 mb-6 px-5 py-2.5 bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 dark:from-primary/20 dark:via-accent/20 dark:to-primary/20 rounded-full border border-primary/20 dark:border-primary/30 shadow-lg shadow-primary/5 backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            <span className="text-sm font-semibold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              India's #1 NDNC Compliance Platform
            </span>
          </div>
          
          <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-balance mb-6 leading-tight">
            <span className="text-foreground dark:text-white">Trusted by Over </span>
            <br />
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_auto] animate-shimmer bg-clip-text text-transparent">
                5,000+ Enterprises
              </span>
              <div className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-primary/0 via-primary/50 to-primary/0 rounded-full"></div>
            </span>
          </h2>
          
          <p className="text-lg md:text-xl text-muted-foreground dark:text-slate-300 max-w-3xl mx-auto leading-relaxed">
            Join leading telecom and compliance organizations streamlining NDNC management with our cutting-edge platform
          </p>
        </div>

        {/* Customer Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-16 md:mb-20">
          {customers.map((customer, index) => (
            <div
              key={index}
              className={`group relative transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"}`}
              style={{ transitionDelay: `${index * 80}ms` }}
            >
              <div className="relative h-full p-6 md:p-8 rounded-2xl border border-border dark:border-slate-700/50 bg-card/80 dark:bg-card/50 backdrop-blur-xl hover:border-primary/50 dark:hover:border-accent/50 transition-all duration-500 group-hover:shadow-2xl group-hover:shadow-primary/10 dark:group-hover:shadow-primary/20 group-hover:-translate-y-2">
                {/* Gradient overlay on hover */}
                <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 bg-gradient-to-br ${customer.gradient} rounded-2xl transition-all duration-500 blur-xl -z-10 group-hover:blur-2xl`}></div>
                <div className="absolute inset-0 opacity-0 group-hover:opacity-5 dark:group-hover:opacity-10 bg-gradient-to-br from-primary to-accent rounded-2xl transition-opacity duration-500"></div>

                <div className="relative z-10 flex flex-col items-center gap-4 text-center">
                  {/* Icon with animation */}
                  <div className="relative">
                    <div className={`absolute inset-0 bg-gradient-to-br ${customer.gradient} rounded-2xl blur-xl opacity-0 group-hover:opacity-50 transition-all duration-500 group-hover:scale-150`}></div>
                    <div className="relative text-6xl md:text-7xl transform group-hover:scale-125 group-hover:rotate-12 transition-all duration-500 filter drop-shadow-2xl">
                      {customer.icon}
                    </div>
                  </div>

                  {/* Company name */}
                  <div className="space-y-3">
                    <h3 className="font-bold text-foreground dark:text-white group-hover:bg-gradient-to-r group-hover:from-primary group-hover:to-accent group-hover:bg-clip-text group-hover:text-transparent transition-all duration-500 text-base md:text-lg">
                      {customer.name}
                    </h3>
                    <div className={`h-1 w-12 mx-auto bg-gradient-to-r ${customer.gradient} rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-center shadow-lg`}></div>
                  </div>

                  {/* Badge */}
                  <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-1.5 rounded-full bg-gradient-to-r ${customer.gradient} bg-opacity-10 text-primary dark:text-accent border border-primary/20 dark:border-accent/20 opacity-0 group-hover:opacity-100 transform scale-95 group-hover:scale-100 transition-all duration-500 shadow-lg`}>
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Trusted Partner
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Stats Section */}
        <div className="mt-16 md:mt-24">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 md:gap-8">
            {[
              { label: "Enterprises Protected", value: "5,000+", icon: "🏢" },
              { label: "Calls Managed Daily", value: "2.5B+", icon: "📞" },
              { label: "Compliance Rate", value: "99.9%", icon: "✓" },
            ].map((stat, index) => (
              <div
                key={index}
                className={`group relative p-8 md:p-10 rounded-2xl border border-border dark:border-slate-700/50 bg-card/80 dark:bg-card/50 backdrop-blur-xl text-center transition-all duration-700 hover:border-primary/50 dark:hover:border-accent/50 hover:shadow-2xl hover:shadow-primary/10 dark:hover:shadow-primary/20 hover:-translate-y-2 ${
                  isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
                }`}
                style={{ transitionDelay: `${600 + index * 100}ms` }}
              >
                {/* Gradient background */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-gradient-to-br from-primary/5 via-accent/5 to-primary/5 rounded-2xl transition-all duration-500"></div>
                <div className="absolute inset-0 opacity-0 group-hover:opacity-10 bg-gradient-to-br from-primary to-accent rounded-2xl transition-opacity duration-500 blur-2xl -z-10"></div>
                
                <div className="relative z-10 space-y-4">
                  {/* Icon */}
                  <div className="text-4xl mb-2 transform group-hover:scale-125 transition-transform duration-500">
                    {stat.icon}
                  </div>
                  
                  {/* Value */}
                  <div className="text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_auto] animate-shimmer bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-500">
                    {stat.value}
                  </div>
                  
                  {/* Label */}
                  <p className="text-muted-foreground dark:text-slate-300 font-medium text-sm md:text-base">
                    {stat.label}
                  </p>
                  
                  {/* Decorative line */}
                  <div className="h-1 w-16 mx-auto bg-gradient-to-r from-primary to-accent rounded-full opacity-0 group-hover:opacity-100 transition-all duration-500 shadow-lg shadow-primary/50"></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className={`mt-16 md:mt-20 text-center transition-all duration-1000 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"}`} style={{ transitionDelay: "900ms" }}>
          <p className="text-muted-foreground dark:text-slate-300 text-lg mb-6">
            Ready to ensure 100% NDNC compliance?
          </p>
          <button className="group relative inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold rounded-full overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-primary/50 hover:scale-105">
            <span className="relative z-10">Get Started Today</span>
            <svg className="relative z-10 w-5 h-5 transform group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
            <div className="absolute inset-0 bg-gradient-to-r from-accent to-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </button>
        </div>
      </div>
    </section>
  );
};

export default StatsBar;
