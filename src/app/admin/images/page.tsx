"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Check, ImagePlus, Upload, X, AlertCircle, ExternalLink } from "lucide-react";
import Link from "next/link";
import { getSiteImages, updateSiteImages, siteImageGroups, type SiteImages } from "@/lib/site-images";
import { uploadPropertyMedia } from "@/lib/storage-upload";

export default function AdminSiteImagesPage() {
  const [images, setImages] = useState<SiteImages | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getSiteImages().then(setImages);
  }, []);

  function update(key: string, value: string) {
    setSaved(false);
    setImages((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  async function handleUpload(key: string, file: File) {
    setUploadingKey(key);
    setError("");
    try {
      const url = await uploadPropertyMedia("site", "images", file);
      update(key, url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally {
      setUploadingKey(null);
    }
  }

  async function handleSave() {
    if (!images) return;
    setSaving(true);
    setError("");
    try {
      await updateSiteImages(images);
      setSaved(true);
    } catch {
      setError("Could not save the images. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  if (!images) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-40 animate-pulse rounded-md bg-ink/[0.06]" />
        <div className="h-72 animate-pulse rounded-lg bg-white/70" />
        <div className="h-64 animate-pulse rounded-lg bg-white/70" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-ink/35">Public website</p>
          <h1 className="mt-2 font-serif text-[30px] leading-none text-ink">Site images</h1>
          <p className="mt-2 max-w-md text-[13px] leading-relaxed text-ink/50">
            Replace any photograph on the public site. Upload a file (Cloudinary) or paste an image URL.
            Promo cards and the photo slider are edited on the{" "}
            <Link href="/admin/homepage" className="text-djerba underline-offset-2 hover:underline">
              Homepage
            </Link>{" "}
            page.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-md bg-djerba px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-cream transition-colors hover:bg-djerba-dark disabled:opacity-50"
        >
          {saved && !saving ? <Check size={14} /> : null}
          {saving ? "Saving..." : saved ? "Saved" : "Save changes"}
        </button>
      </div>

      {error && (
        <p className="mt-5 flex items-start gap-2 rounded-md bg-terracotta/10 px-4 py-3 text-[12.5px] leading-relaxed text-terracotta">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}

      <div className="mt-6 space-y-4">
        {siteImageGroups.map((group) => (
          <section key={group.group} className="rounded-lg border border-ink/[0.07] bg-white">
            <div className="border-b border-ink/[0.06] px-5 py-4">
              <h2 className="font-serif text-[19px] leading-tight text-ink">{group.group}</h2>
            </div>

            <div className="grid gap-4 p-4 sm:p-5 md:grid-cols-2 xl:grid-cols-3">
              {group.slots.map((slot) => {
                const value = images[slot.key] || "";
                const preview = value || slot.fallback;

                return (
                  <div key={slot.key} className="rounded-md border border-ink/[0.07] bg-shell/40 p-3">
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-md bg-sand">
                      {preview ? (
                        <Image src={preview} alt={slot.label} fill sizes="360px" className="object-cover" />
                      ) : (
                        <div className="tile-placeholder flex h-full items-center justify-center text-cream/60">
                          <ImagePlus size={20} />
                        </div>
                      )}

                      {value && (
                        <button
                          type="button"
                          onClick={() => update(slot.key, "")}
                          aria-label={"Remove " + slot.label}
                          className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink/60 text-cream backdrop-blur-sm transition-colors hover:bg-ink/85"
                        >
                          <X size={11} />
                        </button>
                      )}

                      <label className="absolute inset-x-2 bottom-2 flex cursor-pointer items-center justify-center gap-1.5 rounded-md bg-cream/95 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink/70 backdrop-blur-sm transition-colors hover:bg-white">
                        <Upload size={12} />
                        {uploadingKey === slot.key ? "Uploading..." : "Replace image"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => e.target.files?.[0] && handleUpload(slot.key, e.target.files[0])}
                        />
                      </label>
                    </div>

                    <div className="mt-3">
                      <p className="text-[12px] font-semibold text-ink">{slot.label}</p>
                      <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink/45">{slot.helper}</p>

                      <label htmlFor={"img-" + slot.key} className="field-label mt-2.5">
                        Image URL
                      </label>
                      <input
                        id={"img-" + slot.key}
                        value={value}
                        onChange={(e) => update(slot.key, e.target.value)}
                        placeholder={slot.fallback || "https://..."}
                        className="field font-mono text-[11px]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        <div className="flex items-center justify-between gap-3 rounded-lg border border-ink/[0.07] bg-cream/95 p-3 shadow-card">
          <p className="px-1 text-[11px] text-ink/40">
            {saved ? "Changes saved." : "Changes appear on the public site immediately after saving."}
          </p>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-md bg-djerba px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-cream transition-colors hover:bg-djerba-dark disabled:opacity-50"
          >
            <Check size={14} />
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>

        <p className="flex items-center gap-2 px-1 text-[11px] text-ink/40">
          <ExternalLink size={12} />
          Clearing a category tile leaves a blue placeholder until you add your own photo.
        </p>
      </div>
    </div>
  );
}
