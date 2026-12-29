import { NextResponse } from "next/server";
import { checkLibrary } from "@/lib/check-library";
import type { ApiResponse } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request
): Promise<NextResponse<ApiResponse<{ healthy: boolean }>>> {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await checkLibrary();
    return NextResponse.json({ data: { healthy: true } });
  } catch (error) {
    console.error("Library check failed", error);
    return NextResponse.json({ error: "Library check failed" }, { status: 503 });
  }
}
