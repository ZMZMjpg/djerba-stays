"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { X, Upload, ImagePlus, Check, AlertCircle } from "lucide-react";
import { createCategory, updateCategory } from "@/lib/explore";
import { uploadPropertyMedia } from "@/lib/storage-upload";
import type { ExploreCategory } from "@/lib/types";

interface AdminExploreFormProps {
  initialCategory?: ExploreCategory;
}

export default function AdminExploreForm({ initialCategory }: AdminExploreFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialCategory);

  const [title, setTitle] = useState(initialCategory?.title ?? "");
  const [summary, setSummary] = useState(initialCategory?.summary ?? "");
  const [content, setContent] = useState(initialCategory?.content ?? "");
  const [order, setOrder] = useState(initialCategory?.order?.toString() ?? "0");
  const [published, setPublished] = useState(initialCategory?.published ?? false);
  const [coverImage, setCoverImage] = useState(initialCategory?.coverImage ?? "");
  const [gallery, setGallery] = useState<string[]>(initialCategory?.gallery ?? []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleCoverUpload(file: File) {
    setUploading(true);
    setError("");
    try {
      const url = await uploadPropertyMedia("explore", "images", file);
      setCoverImage(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleGalleryUpload(file: File) {
    setUploading(true);
    setError("");
    try {
      const url = await uploadPropertyMedia("explore", "images", file);
      setGallery((prev) => [...prev, url]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!coverImage) {
      setError("Please upload a cover image before saving.");
      return;
    }

    setSaving(true);

    const payload = {
      title,
      slugSource: title,
      summary,
      content,
      coverImage,
      gallery,
      order: Number(order) || 0,
      published,
    };

    try {
      if (isEditing && initialCategory) {
        await updateCategory(initialCategory.id, payload);
      } else {
        await createCategory(payload);
      }
      router.push("/admin/explore");
    } catch {
      setError("Could not save this category. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-4">
      {error && (
        <p className="flex items-start gap-2 rounded-md bg-terracotta/10 px-4 py-3 text-[12.5px] leading-relaxed text-terracotta">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}

      <section className="rounded-lg border border-ink/[0.07] bg-white">
        <div className="border-b border-ink/[0.06] px-5 py-4">
          <h2 className="font-serif text-[19px] leading-tight text-ink">Category information</h2>
          <p className="mt-1 text-[11.5px] text-ink/45">
            The summary appears on the Explore hub; the content opens on its own page.
          </p>
        </div>

        <div className="px-5 py-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="cat-title" className="field-label">
                Title
              </label>
              <input
                id="cat-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Transportation, Cafés..."
                className="field"
              />
            </div>
            <div>
              <label htmlFor="cat-order" className="field-label">
                Display order
              </label>
              <input
                id="cat-order"
                required
                type="number"
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                placeholder="0"
                className="field"
              />
              <p className="mt-1.5 text-[10.5px] text-ink/35">0 shows first.</p>
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="cat-summary" className="field-label">
              Short summary
            </label>
            <input
              id="cat-summary"
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="One line shown on the Explore hub card"
              className="field"
            />
          </div>

          <div className="mt-4">
            <label htmlFor="cat-content" className="field-label">
              Full content
            </label>
            <textarea
              id="cat-content"
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write the guide for this part of the island..."
              rows={9}
              className="field resize-y leading-relaxed"
            />
          </div>

          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-md border border-ink/[0.07] bg-shell/60 px-4 py-3">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-ocean"
            />
            <span>
              <span className="block text-[12.5px] font-medium text-ink">Published</span>
              <span className="mt-0.5 block text-[11px] text-ink/45">Visible on the public site.</span>
            </span>
          </label>
        </div>
      </section>

      <section className="rounded-lg border border-ink/[0.07] bg-white">
        <div className="border-b border-ink/[0.06] px-5 py-4">
          <h2 className="font-serif text-[19px] leading-tight text-ink">Media</h2>
          <p className="mt-1 text-[11.5px] text-ink/45">A cover image is required; the gallery is optional.</p>
        </div>

        <div className="px-5 py-5">
          <p className="field-label">Cover image</p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="relative aspect-[16/10] w-full max-w-[280px] overflow-hidden rounded-md border border-ink/[0.06] bg-sand">
              {coverImage ? (
                <Image src={coverImage} alt="Cover" fill sizes="280px" className="object-cover" />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-ink/25">
                  <ImagePlus size={22} />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em]">No cover yet</span>
                </div>
              )}
            </div>

            <label className="flex w-fit cursor-pointer items-center gap-2 rounded-md bg-djerba px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-cream transition-colors hover:bg-djerba-dark">
              <Upload size={13} />
              {coverImage ? "Replace cover" : "Upload cover"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleCoverUpload(e.target.files[0])}
              />
            </label>
          </div>

          <div className="mt-6 border-t border-ink/[0.06] pt-5">
            <div className="flex items-center justify-between">
              <p className="field-label mb-0">Gallery images (optional)</p>
              <span className="text-[10.5px] text-ink/35">{gallery.length} uploaded</span>
            </div>

            {gallery.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {gallery.map((src, index) => (
                  <div
                    key={src}
                    className="group relative aspect-square overflow-hidden rounded-md border border-ink/[0.06] bg-sand"
                  >
                    <Image src={src} alt={`Gallery ${index + 1}`} fill sizes="120px" className="object-cover" />
                    <button
                      type="button"
                      onClick={() => setGallery((prev) => prev.filter((i) => i !== src))}
                      aria-label={`Remove gallery image ${index + 1}`}
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink/60 text-cream opacity-0 transition-opacity hover:bg-ink/85 group-hover:opacity-100 focus-visible:opacity-100"
                    >
                      <X size={11} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <label className="mt-3 flex w-fit cursor-pointer items-center gap-2 rounded-md border border-ink/15 bg-white px-4 py-2.5 text-[11px] font-semibold text-ink/65 transition-colors hover:border-djerba/30 hover:text-djerba">
              <ImagePlus size={13} />
              Add gallery image
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleGalleryUpload(e.target.files[0])}
              />
            </label>
          </div>

          {uploading && (
            <p className="mt-4 flex items-center gap-2 text-[11px] font-medium text-djerba">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-djerba" />
              Uploading...
            </p>
          )}
        </div>
      </section>

      <div className="sticky bottom-4 z-10 flex flex-col-reverse gap-2 rounded-lg border border-ink/[0.07] bg-cream/95 p-3 shadow-card backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="px-1 text-[11px] text-ink/40">
          {published ? "Published — visible on the public site." : "Unpublished — only visible here."}
        </p>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/explore"
            className="rounded-md px-4 py-2.5 text-[11px] font-semibold text-ink/50 transition-colors hover:text-ink"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center gap-2 rounded-md bg-djerba px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-cream transition-colors hover:bg-djerba-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Check size={14} />
            {saving ? "Saving..." : isEditing ? "Save changes" : "Create category"}
          </button>
        </div>
      </div>
    </form>
  );
}
