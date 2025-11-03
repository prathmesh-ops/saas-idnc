import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

// Mock DNC verification - replace with actual DNC registry API in production
export async function POST(request: NextRequest) {
  try {
    const cookieStore = cookies();
    const tenantId = cookieStore.get("tenant_id")?.value;

    const body = await request.json();
    const { phone_number } = body;

    if (!phone_number) {
      return NextResponse.json(
        { error: "Phone number is required" },
        { status: 400 }
      );
    }

    // Normalize phone number (remove non-digits)
    const normalizedPhone = phone_number.replace(/\D/g, "");

    if (normalizedPhone.length !== 10 && normalizedPhone.length !== 11) {
      return NextResponse.json(
        { error: "Invalid phone number format" },
        { status: 400 }
      );
    }

    // In production, you would:
    // 1. Check against National DNC Registry
    // 2. Check against tenant's internal DNC list
    // 3. Check against state-specific DNC lists
    // 4. Log the verification request

    // Mock verification result
    const isOnDNC = Math.random() > 0.7; // 30% chance of being on DNC
    const registries = [];

    if (isOnDNC) {
      registries.push({
        name: "National DNC Registry",
        registered_date: new Date(
          Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000
        ).toISOString(),
      });
    }

    // Check internal DNC for this tenant
    if (tenantId) {
      // Mock internal DNC check
      const isOnInternalDNC = Math.random() > 0.8;
      if (isOnInternalDNC) {
        registries.push({
          name: "Internal DNC List",
          registered_date: new Date(
            Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000
          ).toISOString(),
        });
      }
    }

    const result = {
      phone_number: normalizedPhone,
      is_on_dnc: registries.length > 0,
      registries,
      can_call: registries.length === 0,
      checked_at: new Date().toISOString(),
      tenant_id: tenantId || null,
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("DNC verification error:", error);
    return NextResponse.json(
      { error: "Failed to verify phone number" },
      { status: 500 }
    );
  }
}
