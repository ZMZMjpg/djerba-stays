import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { isPlaceholderFirebase } from "@/lib/firebase";

export const dynamic = "force-dynamic";

const MAX_BYTES = 12 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"]);

/**
 * Local image upload target used only in the placeholder-Firebase preview
 * (where Cloudinary is not configured). Production keeps using Cloudinary.
 */
export async function POST(request: Request) {
  if (!isPlaceholderFirebase) {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }

  try {
    const form = await request.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file" }, { status: 400 });
    }
    if (!ALLOWED.has(file.type)) {
      return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "File is larger than 12 MB" }, { status: 400 });
    }

    const safeName =
      file.name
        .toLowerCase()
        .replace(/\.[^.]+$/, "")
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/(^-|-$)/g, "")
        .slice(0, 40) || "image";
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const fileName = Date.now() + "-" + safeName + "." + ext;

    const dir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, fileName), Buffer.from(await file.arrayBuffer()));

    return NextResponse.json({ url: "/uploads/" + fileName });
  } catch (error) {
    console.error("[uploads] Could not save file:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
