"use client";

import { useTenant } from "@/app/tenant/TenantContext";
import { useRouter } from "next/navigation";
import { Shield, FileCheck, Search } from "lucide-react";

export default function DNCLandingPage() {
  const { tenant, loading } = useTenant();
  const router = useRouter();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Decorative background elements to match Auth theme */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-rose-400 to-transparent opacity-40 rounded-bl-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-yellow-400 to-transparent opacity-30 rounded-tr-full pointer-events-none" />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 md:py-32 px-4 mt-12 md:mt-16">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="max-w-6xl mx-auto text-center relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            {tenant?.logo && (
              <img
                src={tenant.logo}
                alt={tenant.name}
                className="h-16 md:h-20 mx-auto mb-8 object-contain"
              />
            )}
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              {tenant?.name || "DNC Shield Pro"}
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-8">
              Internal Do Not Call Registry Management System
            </p>
            <p className="text-lg text-muted-foreground mb-12 max-w-2xl mx-auto">
              Ensure TCPA compliance with our comprehensive DNC management
              platform. Verify phone numbers, manage internal lists, and track
              compliance effortlessly.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => router.push("/dnc/dashboard")}
                className="bg-primary text-primary-foreground px-8 py-4 rounded-lg text-lg font-semibold hover:opacity-90 transition-opacity shadow-lg"
              >
                Go to Dashboard
              </button>
              <button
                onClick={() => router.push("/dnc/verify")}
                className="bg-card border-2 border-primary text-foreground px-8 py-4 rounded-lg text-lg font-semibold hover:bg-primary/10 transition-colors"
              >
                Verify a Number
              </button>
            </div>
          </div>
        </div>
        
        {/* Decorative Elements */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl translate-x-1/2 translate-y-1/2"></div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Powerful DNC Management Features
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to maintain TCPA compliance and manage your
              internal Do Not Call registry
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <FeatureCard
              icon="🔍"
              title="Phone Verification"
              description="Instantly verify phone numbers against National DNC Registry and your internal lists"
              link="/dnc/verify"
            />
            <FeatureCard
              icon="📋"
              title="DNC Entry Management"
              description="Easily add, update, and manage phone numbers in your internal DNC registry"
              link="/dnc/add-entry"
            />
            <FeatureCard
              icon="📊"
              title="Analytics Dashboard"
              description="Real-time insights into DNC entries, compliance rates, and agent activity"
              link="/dnc/dashboard"
            />
            <FeatureCard
              icon="👥"
              title="Agent Management"
              description="Track agent compliance, onboarding status, and DNC submission history"
              link="/dnc/dashboard"
            />
            <FeatureCard
              icon="✅"
              title="Compliance Tracking"
              description="Monitor TCPA compliance with detailed records and acceptance logs"
              link="/dnc/dashboard"
            />
            <FeatureCard
              icon="📈"
              title="Activity Logs"
              description="Complete audit trail of all DNC activities for compliance reporting"
              link="/dnc/dashboard"
            />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <StatCard
                number="100%"
                label="TCPA Compliant"
                description="Full compliance with federal regulations"
              />
              <StatCard
                number="24/7"
                label="Real-Time Verification"
                description="Instant DNC status checks"
              />
              <StatCard
                number="Unlimited"
                label="DNC Entries"
                description="No limits on registry size"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Simple, streamlined process for DNC management
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="space-y-8">
              <ProcessStep
                number="1"
                title="Verify Phone Numbers"
                description="Check any phone number against the National DNC Registry and your internal lists before making calls"
              />
              <ProcessStep
                number="2"
                title="Add to Internal Registry"
                description="Customers can request to be added to your internal DNC list. Agents submit entries with complete contact information"
              />
              <ProcessStep
                number="3"
                title="Automatic Compliance"
                description="System automatically prevents calls to registered numbers and maintains compliance records"
              />
              <ProcessStep
                number="4"
                title="Track & Report"
                description="Monitor all DNC activity with detailed logs and generate compliance reports"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-primary/10 to-accent/10">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Ready to Get Started?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Access your DNC dashboard or verify a phone number right now
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => router.push("/dnc/dashboard")}
                className="bg-primary text-primary-foreground px-8 py-4 rounded-lg text-lg font-semibold hover:opacity-90 transition-opacity shadow-lg"
              >
                Access Dashboard
              </button>
              <button
                onClick={() => router.push("/dnc/verify")}
                className="bg-card border-2 border-primary text-foreground px-8 py-4 rounded-lg text-lg font-semibold hover:bg-primary/10 transition-colors"
              >
                Verify Number
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12 bg-card">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
              <div>
                <h3 className="font-semibold mb-4">Quick Links</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>
                    <a href="/dnc/dashboard" className="hover:text-primary">
                      Dashboard
                    </a>
                  </li>
                  <li>
                    <a href="/dnc/verify" className="hover:text-primary">
                      Verify Number
                    </a>
                  </li>
                  <li>
                    <a href="/dnc/add-entry" className="hover:text-primary">
                      Add Entry
                    </a>
                  </li>
                  <li>
                    <a href="/dnc/my-entries" className="hover:text-primary">
                      My Entries
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-4">Resources</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>
                    <a
                      href="https://www.fcc.gov/tcpa"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-primary"
                    >
                      TCPA Guidelines
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.donotcall.gov/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-primary"
                    >
                      National DNC Registry
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-primary">
                      Documentation
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-primary">
                      Support
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-4">Contact</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>Email: support@{tenant?.domain || "example.com"}</li>
                  <li>Phone: (555) 123-4567</li>
                  <li>Hours: 24/7 Support</li>
                </ul>
              </div>
            </div>
            <div className="border-t pt-8 text-center text-sm text-muted-foreground">
              <p>
                © {new Date().getFullYear()} {tenant?.name || "DNC Shield Pro"}
                . All rights reserved.
              </p>
              <p className="mt-2">
                TCPA Compliant | Secure | Reliable
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
  link,
}: {
  icon: string;
  title: string;
  description: string;
  link: string;
}) {
  const router = useRouter();

  return (
    <div
      onClick={() => router.push(link)}
      className="bg-card border rounded-lg p-6 hover:shadow-lg transition-all cursor-pointer hover:border-primary group"
    >
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-3 group-hover:text-primary transition-colors">
        {title}
      </h3>
      <p className="text-muted-foreground text-sm">{description}</p>
    </div>
  );
}

function StatCard({
  number,
  label,
  description,
}: {
  number: string;
  label: string;
  description: string;
}) {
  return (
    <div className="bg-card border rounded-lg p-8">
      <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
        {number}
      </div>
      <div className="text-xl font-semibold mb-2">{label}</div>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

function ProcessStep({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-6 items-start">
      <div className="flex-shrink-0 w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xl font-bold">
        {number}
      </div>
      <div className="flex-1">
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
