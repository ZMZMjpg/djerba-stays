import fs from "node:fs/promises";
import path from "node:path";

/**
 * Local content store used ONLY while the app runs against the placeholder
 * Firebase project (see isPlaceholderFirebase). It lets the admin edit the
 * homepage and site images in a local preview without Firebase credentials.
 * It is never used once a real Firebase project is configured.
 */
const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "content.json");

export interface LocalContent {
  homepage?: Record<string, unknown>;
  siteImages?: Record<string, string>;
}

export async function readLocalContent(): Promise<LocalContent> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    const parsed = JSON.parse(raw) as LocalContent;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export async function writeLocalContent(patch: Partial<LocalContent>): Promise<void> {
  const current = await readLocalContent();
  const next: LocalContent = { ...current };

  if (patch.homepage) {
    next.homepage = { ...(current.homepage ?? {}), ...patch.homepage };
  }
  if (patch.siteImages) {
    next.siteImages = { ...(current.siteImages ?? {}), ...patch.siteImages };
  }

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(next, null, 2), "utf8");
}
