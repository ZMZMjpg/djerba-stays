import { NextResponse } from "next/server";
import { isPlaceholderFirebase } from "@/lib/firebase";
import { readLocalContent, writeLocalContent } from "@/lib/local-content";
import { isSameOrigin } from "@/lib/same-origin";

export const dynamic = "force-dynamic";

/** Local preview only - never active with a real Firebase project. */
function allowed() {
  return isPlaceholderFirebase;
}

export async function GET() {
  if (!allowed()) return NextResponse.json({ error: "Not available" }, { status: 404 });
  return NextResponse.json(await readLocalContent());
}

export async function POST(request: Request) {
  if (!allowed()) return NextResponse.json({ error: "Not available" }, { status: 404 });
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      section?: "homepage" | "siteImages";
      value?: Record<string, unknown>;
    };

    if (!body.section || (body.section !== "homepage" && body.section !== "siteImages")) {
      return NextResponse.json({ error: "Unknown section" }, { status: 400 });
    }
    if (!body.value || typeof body.value !== "object") {
      return NextResponse.json({ error: "Missing value" }, { status: 400 });
    }

    const patch =
      body.section === "homepage"
        ? { homepage: body.value }
        : { siteImages: body.value as Record<string, string> };
    await writeLocalContent(patch);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[content] Could not save:", error);
    return NextResponse.json({ error: "Could not save" }, { status: 500 });
  }
}
