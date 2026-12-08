import { NextResponse } from "next/server";
import { doc, getDoc } from "firebase/firestore";
import { db, isPlaceholderFirebase } from "@/lib/firebase";

export const dynamic = "force-dynamic";

/**
 * Serves the photos the admin uploads without Firebase Storage (which needs a
 * paid plan). The bytes live in a `media` document and are streamed from here.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (isPlaceholderFirebase) {
    return new NextResponse("Not found", { status: 404 });
  }

  const { id } = await params;
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(id)) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const snapshot = await getDoc(doc(db, "media", id));
    if (!snapshot.exists()) return new NextResponse("Not found", { status: 404 });

    const data = snapshot.data() as { data?: unknown; type?: unknown };
    if (typeof data.data !== "string" || data.data.length === 0) {
      return new NextResponse("Not found", { status: 404 });
    }

    const bytes = new Uint8Array(Buffer.from(data.data, "base64"));
    const type = typeof data.type === "string" && data.type.startsWith("image/") ? data.type : "image/jpeg";

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": type,
        "Content-Length": String(bytes.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("[media] Could not read image:", error);
    return new NextResponse("Not found", { status: 404 });
  }
}
