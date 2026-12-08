import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-api";
import {
  getBankDetails,
  isBankConfigured,
  normalizeBankDetails,
  saveBankDetails
} from "@/lib/bank-details";

export const runtime = "nodejs";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  const details = await getBankDetails();
  return NextResponse.json({
    details,
    configured: isBankConfigured(details)
  });
}

export async function PUT(request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "We could not read those bank details." },
      { status: 400 }
    );
  }

  const normalized = normalizeBankDetails(body);
  const hasAny =
    normalized.bankName || normalized.accountName || normalized.accountNumber;
  const hasAll =
    normalized.bankName && normalized.accountName && normalized.accountNumber;

  if (hasAny && !hasAll) {
    return NextResponse.json(
      {
        error:
          "Please provide the bank name, account name and account number together."
      },
      { status: 400 }
    );
  }

  const details = await saveBankDetails(normalized);
  return NextResponse.json({
    details,
    configured: isBankConfigured(details)
  });
}
