"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  Upload,
  X,
  Tags,
  AlertCircle,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import {
  categorySlug,
  createStayCategory,
  defaultStayCategories,
  deleteStayCategory,
  getAllStayCategoriesForAdmin,
  updateStayCategory,
  type StayCategoryInput,
} from "@/lib/categories";
import { uploadPropertyMedia } from "@/lib/storage-upload";
import type { StayCategory } from "@/lib/types";

type Draft = StayCategory & { saving?: boolean; isNew?: boolean };

/**
 * Firestore's own message for an undeployed ruleset is just "Missing or
 * insufficient permissions", which is not actionable for the owner.
 */
function describeError(error: unknown, fallback: string): string {
  if (error && typeof error === "object" && "code" in error) {
    const code = (error as { code?: string }).code;
    if (code === "permission-denied") {
      return "Firestore refused this change. Publish the updated security rules (npx firebase-tools deploy --only firestore:rules --project djerba-stays), then try again.";
    }
    if (code === "unavailable" || code === "failed-precondition") {
      return "Could not reach the database. Check your connection and try again.";
    }
  }
  return error instanceof Error ? error.message : fallback;
}

function toInput(draft: Draft, slug: string, order: number): StayCategoryInput {
  return {
    slug,
    label: draft.label.trim().slice(0, 60),
    labelFr: draft.labelFr.trim().slice(0, 60),
    note: draft.note.trim().slice(0, 80),
    noteFr: draft.noteFr.trim().slice(0, 80),
    description: draft.description.trim().slice(0, 300),
    descriptionFr: draft.descriptionFr.trim().slice(0, 300),
    image: draft.image.trim(),
    order,
    hidden: draft.hidden,
  };
}

export default function AdminCategoriesPage() {
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [unsavedStarters, setUnsavedStarters] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  async function load() {
    setLoading(true);
    const stored = await getAllStayCategoriesForAdmin();
    if (stored.length === 0) {
      setUnsavedStarters(true);
      setDrafts(defaultStayCategories.map((category) => ({ ...category, isNew: true })));
    } else {
      setUnsavedStarters(false);
      setDrafts(stored.map((category) => ({ ...category })));
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function updateDraft(key: string, patch: Partial<Draft>) {
    setDrafts((prev) => prev.map((draft) => (draft.id === key ? { ...draft, ...patch } : draft)));
    setNotice("");
  }

  function addDraft() {
    setDrafts((prev) => [
      ...prev,
      {
        id: "new-" + Date.now() + "-" + prev.length,
        slug: "",
        label: "",
        labelFr: "",
        note: "",
        noteFr: "",
        description: "",
        descriptionFr: "",
        image: "",
        order: prev.length,
        hidden: false,
        isNew: true,
      },
    ]);
    setNotice("");
  }

  function move(key: string, direction: -1 | 1) {
    setDrafts((prev) => {
      const index = prev.findIndex((draft) => draft.id === key);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next.map((draft, i) => ({ ...draft, order: i }));
    });
    setNotice("");
  }

  async function saveDraft(draft: Draft) {
    if (!draft.label.trim()) {
      setError("Give the category a name before saving.");
      return;
    }

    setError("");
    setNotice("");
    updateDraft(draft.id, { saving: true });

    const taken = drafts
      .filter((entry) => entry.id !== draft.id)
      .map((entry) => entry.slug || categorySlug(entry.label, []));
    const slug = draft.slug && draft.slug !== draft.id ? draft.slug : categorySlug(draft.label, taken);
    const order = drafts.findIndex((entry) => entry.id === draft.id);
    const payload = toInput(draft, slug, order < 0 ? draft.order : order);

    try {
      if (!draft.isNew) {
        await updateStayCategory(draft.id, payload);
      } else {
        await createStayCategory(payload);
      }
      await load();
      setNotice("Category saved.");
    } catch (err) {
      setError(describeError(err, "Could not save this category. Please try again."));
      setDrafts((prev) => prev.map((entry) => (entry.id === draft.id ? { ...entry, saving: false } : entry)));
    }
  }

  async function handleDelete(draft: Draft) {
    if (!draft.isNew && !confirm("Delete this category? Houses keep their other categories.")) return;

    setError("");
    setNotice("");
    try {
      if (!draft.isNew) await deleteStayCategory(draft.id);
      setDrafts((prev) => prev.filter((entry) => entry.id !== draft.id).map((entry, i) => ({ ...entry, order: i })));
      setNotice("Category removed.");
    } catch (err) {
      setError(describeError(err, "Could not delete this category. Please try again."));
    }
  }

  async function seedStarters() {
    setSeeding(true);
    setError("");
    try {
      for (const [index, category] of defaultStayCategories.entries()) {
        await createStayCategory(toInput(category, category.slug, index));
      }
      await load();
      setNotice("Starter categories stored. You can edit them from here.");
    } catch (err) {
      setError(describeError(err, "Could not store the starter categories."));
    } finally {
      setSeeding(false);
    }
  }

  async function handleImageUpload(draft: Draft, file: File) {
    const key = "upload-" + draft.id;
    setUploadingId(key);
    setError("");
    try {
      const url = await uploadPropertyMedia("homepage", "images", file);
      updateDraft(draft.id, { image: url });
    } catch (err) {
      setError(describeError(err, "Upload failed. Please try again."));
    } finally {
      setUploadingId(null);
    }
  }

  const visibleCount = drafts.filter((draft) => !draft.hidden).length;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-ink/35">Homepage</p>
          <h1 className="mt-2 font-serif text-[30px] leading-none text-ink">Categories</h1>
          <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-ink/50">
            Each category is a tile on the homepage. A tile can be a photo or a text card, and it links to the stays
            in that category. Assign houses to categories from the house editor.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/homepage"
            className="rounded-md border border-ink/10 bg-white px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink/55 transition-colors hover:border-djerba/30 hover:text-djerba"
          >
            Homepage
          </Link>
          <button
            type="button"
            onClick={addDraft}
            className="inline-flex items-center gap-2 rounded-md bg-djerba px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-cream transition-colors hover:bg-djerba-dark"
          >
            <Plus size={14} />
            Add category
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-5 flex items-start gap-2 rounded-md bg-terracotta/10 px-4 py-3 text-[12.5px] leading-relaxed text-terracotta">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}
      {notice && (
        <p className="mt-5 flex items-start gap-2 rounded-md bg-sea/15 px-4 py-3 text-[12.5px] leading-relaxed text-djerba">
          <Check size={15} className="mt-0.5 shrink-0" />
          {notice}
        </p>
      )}

      {unsavedStarters && !loading && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-sun/30 bg-sun/10 px-4 py-3">
          <p className="text-[12px] leading-relaxed text-ink/60">
            These six are the built-in starter categories and are not stored yet. Store them to edit, reorder or rename
            them.
          </p>
          <button
            type="button"
            onClick={seedStarters}
            disabled={seeding}
            className="inline-flex items-center gap-1.5 rounded-md bg-ink px-3.5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-cream disabled:opacity-50"
          >
            <Check size={12} />
            {seeding ? "Storing..." : "Store starters"}
          </button>
        </div>
      )}

      <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/35">
        {loading ? "Loading categories…" : `${visibleCount} shown · ${drafts.length} total`}
      </p>

      {loading ? (
        <div className="mt-4 space-y-2">
          {[0, 1, 2].map((index) => (
            <div key={index} className="h-28 animate-pulse rounded-lg bg-white/70" />
          ))}
        </div>
      ) : drafts.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed border-ink/10 bg-white/60 px-6 py-16 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-shell text-djerba/50">
            <Tags size={19} />
          </span>
          <p className="mt-4 font-serif text-lg text-ink/70">No categories yet.</p>
          <p className="mt-2 text-[12.5px] text-ink/40">Add one to start linking guests to a filtered list of stays.</p>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {drafts.map((draft) => (
            <section
              key={draft.id}
              className={
                "rounded-lg border bg-white " +
                (draft.hidden ? "border-ink/[0.07] opacity-80" : "border-ink/[0.07]")
              }
            >
              <div className="flex flex-wrap items-start gap-4 p-4 sm:flex-nowrap">
                <div className="w-full shrink-0 sm:w-[168px]">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md border border-ink/[0.06] bg-shell">
                    {draft.image ? (
                      <Image
                        src={draft.image}
                        alt={draft.label || "Category tile"}
                        fill
                        sizes="168px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-1.5 px-2 text-center text-ink/30">
                        <ImagePlus size={18} />
                        <span className="text-[9.5px] font-semibold uppercase tracking-[0.12em]">Text tile</span>
                      </div>
                    )}

                    {draft.image && (
                      <button
                        type="button"
                        onClick={() => updateDraft(draft.id, { image: "" })}
                        aria-label="Remove photo and use a text tile"
                        className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink/60 text-cream backdrop-blur-sm transition-colors hover:bg-ink/85"
                      >
                        <X size={11} />
                      </button>
                    )}
                  </div>

                  <label className="mt-2 flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-ink/15 px-2 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-ink/60 transition-colors hover:border-djerba/30 hover:text-djerba">
                    <Upload size={11} />
                    {uploadingId === "upload-" + draft.id ? "Uploading..." : "Photo"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        event.target.value = "";
                        if (file) handleImageUpload(draft, file);
                      }}
                    />
                  </label>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <label className="block">
                      <span className="field-label">Name (EN)</span>
                      <input
                        className="field"
                        maxLength={60}
                        value={draft.label}
                        onChange={(event) => updateDraft(draft.id, { label: event.target.value })}
                        placeholder="Beach houses"
                      />
                    </label>
                    <label className="block">
                      <span className="field-label">Name (FR)</span>
                      <input
                        className="field"
                        maxLength={60}
                        value={draft.labelFr}
                        onChange={(event) => updateDraft(draft.id, { labelFr: event.target.value })}
                        placeholder="Maisons de plage"
                      />
                    </label>
                    <label className="block">
                      <span className="field-label">Small line (EN)</span>
                      <input
                        className="field"
                        maxLength={80}
                        value={draft.note}
                        onChange={(event) => updateDraft(draft.id, { note: event.target.value })}
                        placeholder="Steps from the sand"
                      />
                    </label>
                    <label className="block">
                      <span className="field-label">Small line (FR)</span>
                      <input
                        className="field"
                        maxLength={80}
                        value={draft.noteFr}
                        onChange={(event) => updateDraft(draft.id, { noteFr: event.target.value })}
                        placeholder="À deux pas du sable"
                      />
                    </label>
                    <label className="block">
                      <span className="field-label">Description (EN)</span>
                      <input
                        className="field"
                        maxLength={300}
                        value={draft.description}
                        onChange={(event) => updateDraft(draft.id, { description: event.target.value })}
                        placeholder="Shown as the intro line on the stays page."
                      />
                    </label>
                    <label className="block">
                      <span className="field-label">Description (FR)</span>
                      <input
                        className="field"
                        maxLength={300}
                        value={draft.descriptionFr}
                        onChange={(event) => updateDraft(draft.id, { descriptionFr: event.target.value })}
                        placeholder="Affiché en introduction sur la page des séjours."
                      />
                    </label>
                    <label className="block sm:col-span-2">
                      <span className="field-label">Photo URL (optional)</span>
                      <input
                        className="field"
                        value={draft.image}
                        onChange={(event) => updateDraft(draft.id, { image: event.target.value })}
                        placeholder="https://... or upload a photo"
                      />
                    </label>
                  </div>

                  <p className="mt-2 text-[10.5px] text-ink/40">
                    Link: <span className="font-mono text-ink/55">/stays?category={draft.slug || "…"}</span>
                    {draft.isNew && " · saved when you press Save"}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-ink/[0.06] pt-3">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => move(draft.id, -1)}
                        aria-label="Move up"
                        className="flex h-8 w-8 items-center justify-center rounded-md border border-ink/10 text-ink/50 transition-colors hover:border-djerba/30 hover:text-djerba"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => move(draft.id, 1)}
                        aria-label="Move down"
                        className="flex h-8 w-8 items-center justify-center rounded-md border border-ink/10 text-ink/50 transition-colors hover:border-djerba/30 hover:text-djerba"
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateDraft(draft.id, { hidden: !draft.hidden })}
                        className={
                          "ml-1 inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[10.5px] font-medium transition-colors " +
                          (draft.hidden
                            ? "border-ink/10 bg-white text-ink/50 hover:text-ink"
                            : "border-djerba/20 bg-shell/70 text-djerba")
                        }
                      >
                        {draft.hidden ? <EyeOff size={12} /> : <Eye size={12} />}
                        {draft.hidden ? "Hidden" : "Shown"}
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDelete(draft)}
                        className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-medium text-terracotta/80 transition-colors hover:bg-terracotta/[0.07] hover:text-terracotta"
                      >
                        <Trash2 size={12} />
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => saveDraft(draft)}
                        disabled={draft.saving}
                        className="inline-flex items-center gap-1.5 rounded-md bg-djerba px-3.5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-cream transition-colors hover:bg-djerba-dark disabled:opacity-50"
                      >
                        <Check size={12} />
                        {draft.saving ? "Saving..." : "Save"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
