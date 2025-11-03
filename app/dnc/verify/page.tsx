"use client";

import { useState } from "react";
import { useTenant } from "@/app/tenant/TenantContext";

interface VerificationResult {
  phone_number: string;
  is_on_dnc: boolean;
  registries: Array<{
    name: string;
    registered_date: string;
  }>;
  can_call: boolean;
  checked_at: string;
}

export default function VerifyPage() {
  const { tenant } = useTenant();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/dnc/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ phone_number: phoneNumber }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Verification failed");
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const formatPhoneNumber = (value: string) => {
    const cleaned = value.replace(/\D/g, "");
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (match) {
      return `(${match[1]}) ${match[2]}-${match[3]}`;
    }
    return value;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                DNC Verification
              </h1>
              <p className="text-muted-foreground mt-1">
                Check if a phone number is on the Do Not Call registry
              </p>
            </div>
            <a
              href="/dnc/dashboard"
              className="text-primary hover:underline font-medium"
            >
              ← Back to Dashboard
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Verification Form */}
        <div className="bg-card border rounded-lg p-8 mb-6">
          <form onSubmit={handleVerify} className="space-y-6">
            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-medium mb-2"
              >
                Phone Number
              </label>
              <input
                type="tel"
                id="phone"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="(555) 123-4567"
                className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
                required
              />
              <p className="text-xs text-muted-foreground mt-2">
                Enter a 10-digit US phone number
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="animate-spin">⏳</span>
                  Verifying...
                </span>
              ) : (
                "Verify Number"
              )}
            </button>
          </form>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2">
              <span className="text-xl">⚠️</span>
              <div>
                <h3 className="font-semibold">Verification Error</h3>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Verification Result */}
        {result && (
          <div
            className={`border rounded-lg p-6 ${
              result.is_on_dnc
                ? "bg-red-50 border-red-200"
                : "bg-green-50 border-green-200"
            }`}
          >
            <div className="flex items-start gap-4 mb-4">
              <div className="text-4xl">
                {result.is_on_dnc ? "🚫" : "✅"}
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-2">
                  {result.is_on_dnc
                    ? "Number is on DNC Registry"
                    : "Number is NOT on DNC Registry"}
                </h2>
                <p className="text-lg font-mono">
                  {formatPhoneNumber(result.phone_number)}
                </p>
              </div>
            </div>

            <div className="border-t pt-4 mt-4">
              <h3 className="font-semibold mb-3">Verification Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Can Call:</span>
                  <span className="font-semibold">
                    {result.can_call ? "Yes ✅" : "No ❌"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Checked At:</span>
                  <span className="font-semibold">
                    {new Date(result.checked_at).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tenant:</span>
                  <span className="font-semibold">{tenant?.name}</span>
                </div>
              </div>
            </div>

            {result.registries.length > 0 && (
              <div className="border-t pt-4 mt-4">
                <h3 className="font-semibold mb-3">
                  Found on {result.registries.length} Registry(ies)
                </h3>
                <div className="space-y-3">
                  {result.registries.map((registry, index) => (
                    <div
                      key={index}
                      className="bg-white border rounded-lg p-3"
                    >
                      <div className="font-semibold">{registry.name}</div>
                      <div className="text-sm text-muted-foreground">
                        Registered:{" "}
                        {new Date(registry.registered_date).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!result.can_call && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-4">
                <div className="flex items-start gap-2">
                  <span className="text-xl">⚠️</span>
                  <div className="text-sm">
                    <h4 className="font-semibold text-yellow-900 mb-1">
                      TCPA Compliance Warning
                    </h4>
                    <p className="text-yellow-800">
                      This number is registered on a Do Not Call list. Making
                      unsolicited calls to this number may violate TCPA
                      regulations and result in penalties up to $43,792 per
                      violation.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Information Section */}
        <div className="bg-muted rounded-lg p-6 mt-6">
          <h3 className="font-semibold mb-3">About DNC Verification</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span>•</span>
              <span>
                This tool checks against the National DNC Registry and your
                organization&apos;s internal DNC list
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span>•</span>
              <span>
                Verification results are logged for compliance tracking
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span>•</span>
              <span>
                Always verify numbers before making outbound calls to ensure
                TCPA compliance
              </span>
            </li>
          </ul>
        </div>
      </main>
    </div>
  );
}
