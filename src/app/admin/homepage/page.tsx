"use client";

import { useEffect, useId, useState } from "react";
import { getHomepageSettings, updateHomepageSettings } from "@/lib/homepage-settings";
import { getPublicCategories } from "@/lib/categories";
import { uploadPropertyMedia } from "@/lib/storage-upload";
import type {
  HomepageContent,
  HomepageSectionKey,
  HomepageSections,
  HomepageSettings,
  StayCategory,
} from "@/lib/types";
import Image from "next/image";
import Link from "next/link";
import {
  Upload,
  X,
  Check,
  ImagePlus,
  AlertCircle,
  ArrowUpRight,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

function Field({
  label,
  value,
  onChange,
  placeholder,
  hint,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  multiline?: boolean;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={2}
          className="field resize-none"
        />
      ) : (
        <input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="field"
        />
      )}
      {hint && <p className="mt-1 text-[10.5px] leading-relaxed text-ink/40">{hint}</p>}
    </div>
  );
}

function Panel({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-ink/[0.07] bg-white">
      <div className="border-b border-ink/[0.06] px-5 py-4">
        <h2 className="font-serif text-[19px] leading-tight text-ink">{title}</h2>
        {description && <p className="mt-1 text-[11.5px] leading-relaxed text-ink/45">{description}</p>}
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

const sectionCatalogue: Record<HomepageSectionKey, { label: string; hint: string }> = {
  promoCards: { label: "Promo cards", hint: "The three cards under the hero." },
  categories: { label: "Category tiles", hint: "“Browse by category” grid." },
  photoBanner: { label: "Photo slider", hint: "Full-width rotating photo band." },
  whyUs: { label: "Why us", hint: "“A local team, not a booking algorithm.”" },
  closing: { label: "Closing band", hint: "The final call to action." },
};

export default function AdminHomepagePage() {
  const [settings, setSettings] = useState<HomepageSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [categories, setCategories] = useState<StayCategory[]>([]);

  useEffect(() => {
    getHomepageSettings().then(setSettings);
    getPublicCategories().then(setCategories);
  }, []);

  if (!settings) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-40 animate-pulse rounded-md bg-ink/[0.06]" />
        <div className="h-72 animate-pulse rounded-lg bg-white/70" />
        <div className="h-64 animate-pulse rounded-lg bg-white/70" />
      </div>
    );
  }

  function touch(next: HomepageSettings) {
    setSaved(false);
    setSettings(next);
  }

  function updateCard(index: number, field: keyof HomepageSettings["promoCards"][number], value: string) {
    if (!settings) return;
    const cards = [...settings.promoCards];
    cards[index] = { ...cards[index], [field]: value };
    touch({ ...settings, promoCards: cards });
  }

  function updateContent(field: keyof HomepageContent, value: string) {
    if (!settings) return;
    touch({ ...settings, content: { ...settings.content, [field]: value } });
  }

  function toggleSection(key: keyof HomepageSections) {
    if (!settings) return;
    touch({
      ...settings,
      sections: { ...settings.sections, [key]: !settings.sections[key] },
    });
  }

  function moveSection(key: HomepageSectionKey, direction: -1 | 1) {
    if (!settings) return;
    const order = [...settings.sectionOrder];
    const index = order.indexOf(key);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= order.length) return;
    [order[index], order[target]] = [order[target], order[index]];
    touch({ ...settings, sectionOrder: order });
  }

  async function handleCardImageUpload(index: number, file: File) {
    const key = "card-" + index;
    setUploadingKey(key);
    setError("");
    try {
      const url = await uploadPropertyMedia("homepage", "images", file);
      updateCard(index, "image", url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally {
      setUploadingKey(null);
    }
  }

  async function handleAddBannerImage(file: File) {
    setUploadingKey("banner-new");
    setError("");
    try {
      const url = await uploadPropertyMedia("homepage", "images", file);
      if (!settings) return;
      touch({ ...settings, bannerImages: [...settings.bannerImages, url] });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally {
      setUploadingKey(null);
    }
  }

  function removeBannerImage(url: string) {
    if (!settings) return;
    touch({ ...settings, bannerImages: settings.bannerImages.filter((img) => img !== url) });
  }

  async function handleSave() {
    if (!settings) return;
    setSaving(true);
    setError("");
    try {
      await updateHomepageSettings(settings);
      setSaved(true);
    } catch (err) {
      const code = err && typeof err === "object" && "code" in err ? (err as { code?: string }).code : undefined;
      setError(
        code === "permission-denied"
          ? "Firestore refused the save. Publish the updated security rules (npx firebase-tools deploy --only firestore:rules --project djerba-stays), then try again."
          : err instanceof Error
            ? err.message
            : "Could not save. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-ink/35">Public homepage</p>
          <h1 className="mt-2 font-serif text-[30px] leading-none text-ink">Homepage</h1>
          <p className="mt-2 max-w-md text-[13px] leading-relaxed text-ink/50">
            Control the hero wording, every section&apos;s text, and which sections appear. Photographs live on the
            Site images page.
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
        <Panel
          title="Sections & order"
          description="Untick a block to take it off the homepage, and use the arrows to set the top-to-bottom order below the hero."
        >
          <ol className="space-y-2">
            {settings.sectionOrder.map((key, index) => {
              const meta = sectionCatalogue[key];
              const visible = settings.sections[key];
              return (
                <li
                  key={key}
                  className={
                    "flex items-center gap-3 rounded-md border px-3 py-2.5 transition-colors " +
                    (visible ? "border-djerba/25 bg-shell/60" : "border-ink/[0.08] bg-white")
                  }
                >
                  <span className="w-5 shrink-0 text-[10.5px] font-semibold tabular-nums text-ink/35">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={visible}
                      onChange={() => toggleSection(key)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-ocean"
                    />
                    <span className="min-w-0">
                      <span className="block text-[12.5px] font-medium text-ink">{meta.label}</span>
                      <span className="mt-0.5 block text-[10.5px] leading-relaxed text-ink/45">{meta.hint}</span>
                    </span>
                  </label>
                  <span className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveSection(key, -1)}
                      disabled={index === 0}
                      aria-label={"Move " + meta.label + " up"}
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-ink/10 text-ink/50 transition-colors hover:border-djerba/30 hover:text-djerba disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(key, 1)}
                      disabled={index === settings.sectionOrder.length - 1}
                      aria-label={"Move " + meta.label + " down"}
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-ink/10 text-ink/50 transition-colors hover:border-djerba/30 hover:text-djerba disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowDown size={13} />
                    </button>
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="mt-3 text-[10.5px] leading-relaxed text-ink/40">
            The hero is always first. Press Save changes to publish the new order. Empty text fields fall back to the
            built-in English/French copy.
          </p>
        </Panel>

        <Panel
          title="Hero"
          description="Wording over the main photograph. Leave a field empty to use the built-in English/French copy."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Eyebrow"
              value={settings.content.heroEyebrow}
              onChange={(v) => updateContent("heroEyebrow", v)}
              placeholder="Djerba · Tunisia"
            />
            <Field
              label="Small note"
              value={settings.content.heroNote}
              onChange={(v) => updateContent("heroNote", v)}
              placeholder="Curated on the island"
            />
            <div className="sm:col-span-2">
              <Field
                label="Headline"
                value={settings.content.heroTitle}
                onChange={(v) => updateContent("heroTitle", v)}
                placeholder="Find your place in the sun."
              />
            </div>
            <div className="sm:col-span-2">
              <Field
                label="Subtitle"
                value={settings.content.heroSubtitle}
                onChange={(v) => updateContent("heroSubtitle", v)}
                placeholder="Villas, family houses and traditional homes across the island…"
                multiline
              />
            </div>
          </div>
        </Panel>

        <Panel title="Promo cards" description="Three cards directly under the hero.">
          <div className="grid gap-4 lg:grid-cols-3">
            {settings.promoCards.map((card, index) => (
              <div key={index} className="rounded-md border border-ink/[0.07] bg-shell/40 p-3">
                <div className="relative aspect-[3/2] w-full overflow-hidden rounded-md bg-sand">
                  {card.image ? (
                    <Image src={card.image} alt={card.title || "Promo card"} fill sizes="320px" className="object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-ink/25">
                      <ImagePlus size={20} />
                    </div>
                  )}

                  <label className="absolute inset-x-2 bottom-2 flex cursor-pointer items-center justify-center gap-1.5 rounded-md bg-cream/95 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink/70 backdrop-blur-sm transition-colors hover:bg-white">
                    <Upload size={12} />
                    {uploadingKey === "card-" + index ? "Uploading..." : "Replace image"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && handleCardImageUpload(index, e.target.files[0])}
                    />
                  </label>
                </div>

                <div className="mt-3 space-y-2.5">
                  <Field label="Title" value={card.title} onChange={(v) => updateCard(index, "title", v)} />
                  <Field
                    label="Description"
                    value={card.description}
                    onChange={(v) => updateCard(index, "description", v)}
                    multiline
                  />
                  <Field label="Link text" value={card.linkText} onChange={(v) => updateCard(index, "linkText", v)} />
                  <div>
                    <label htmlFor={"card-category-" + index} className="field-label">
                      Opens this category
                    </label>
                    <select
                      id={"card-category-" + index}
                      value={card.category ?? ""}
                      onChange={(e) => updateCard(index, "category", e.target.value)}
                      className="field cursor-pointer"
                    >
                      <option value="">No category, use the link below</option>
                      {categories.map((entry) => (
                        <option key={entry.slug} value={entry.slug}>
                          {entry.label || entry.slug}
                        </option>
                      ))}
                    </select>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-ink/40">
                      Pick a category and the card opens only the stays in it.
                    </p>
                  </div>
                  <Field
                    label="Link URL"
                    value={card.linkHref}
                    onChange={(v) => updateCard(index, "linkHref", v)}
                    hint="Used only when no category is picked above."
                  />
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel
          title="Category tiles"
          description="The tiles, their photos and their order live on the Categories page. Hide the whole block above, or hide single tiles there."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Script line"
              value={settings.content.categoriesScript}
              onChange={(v) => updateContent("categoriesScript", v)}
              placeholder="a pool kind of day"
            />
            <Field
              label="Heading"
              value={settings.content.categoriesTitle}
              onChange={(v) => updateContent("categoriesTitle", v)}
              placeholder="Browse by category"
            />
          </div>

          <div className="mt-5 border-t border-ink/[0.06] pt-4">
            <p className="field-label">Tile size</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {(
                [
                  { key: "compact", label: "Compact", hint: "Small cards, less page height" },
                  { key: "large", label: "Large", hint: "Tall photo tiles" },
                ] as const
              ).map((option) => {
                const active = settings.categoriesShape === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => touch({ ...settings, categoriesShape: option.key })}
                    className={
                      "rounded-md border px-3.5 py-2 text-left transition-colors " +
                      (active
                        ? "border-djerba bg-djerba text-cream"
                        : "border-ink/[0.1] bg-white text-ink/60 hover:border-djerba/30 hover:text-djerba")
                    }
                  >
                    <span className="block text-[12px] font-medium">{option.label}</span>
                    <span className={"block text-[10px] " + (active ? "text-cream/70" : "text-ink/40")}>
                      {option.hint}
                    </span>
                  </button>
                );
              })}
            </div>

            <Link
              href="/admin/categories"
              className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-djerba transition-colors hover:text-djerba-dark"
            >
              Manage categories and tiles
              <ArrowUpRight size={12} />
            </Link>
          </div>
        </Panel>

        <Panel title="Photo slider" description="Add as many photos as you like. They rotate every 5 seconds.">
          <div className="flex flex-wrap gap-2.5">
            {settings.bannerImages.map((src) => (
              <div key={src} className="group relative h-24 w-32 overflow-hidden rounded-md bg-sand">
                <Image src={src} alt="Banner slide" fill sizes="128px" className="object-cover" />
                <button
                  type="button"
                  onClick={() => removeBannerImage(src)}
                  aria-label="Remove banner photo"
                  className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink/60 text-cream backdrop-blur-sm transition-colors hover:bg-ink/85"
                >
                  <X size={11} />
                </button>
              </div>
            ))}

            <label className="flex h-24 w-32 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-md border border-dashed border-ink/15 text-ink/40 transition-colors hover:border-djerba/40 hover:text-djerba">
              <ImagePlus size={16} />
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.1em]">
                {uploadingKey === "banner-new" ? "Uploading..." : "Add photo"}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleAddBannerImage(e.target.files[0])}
              />
            </label>
          </div>

          {settings.bannerImages.length === 0 && (
            <p className="mt-3 flex items-center gap-2 rounded-md bg-sun/10 px-3 py-2 text-[11.5px] text-ink/60">
              <AlertCircle size={13} className="shrink-0 text-sun" />
              Without photos the slider is hidden on the homepage.
            </p>
          )}

          <div className="mt-5 grid gap-4 border-t border-ink/[0.06] pt-5 sm:grid-cols-2">
            <Field
              label="Slider headline"
              value={settings.bannerHeadline}
              onChange={(v) => touch({ ...settings, bannerHeadline: v })}
              placeholder="Somewhere in Djerba"
            />
            <Field
              label="Slider subtext"
              value={settings.bannerSubtext}
              onChange={(v) => touch({ ...settings, bannerSubtext: v })}
              placeholder="A closer look at island life, one photo at a time."
            />
          </div>
        </Panel>

        <Panel title="Why us" description="The three reasons below the slider keep their icons and text.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Script line"
              value={settings.content.whyScript}
              onChange={(v) => updateContent("whyScript", v)}
              placeholder="why us"
            />
            <Field
              label="Heading"
              value={settings.content.whyTitle}
              onChange={(v) => updateContent("whyTitle", v)}
              placeholder="A local team, not a booking algorithm."
            />
            <div className="sm:col-span-2">
              <Field
                label="Intro"
                value={settings.content.whySubtitle}
                onChange={(v) => updateContent("whySubtitle", v)}
                multiline
              />
            </div>
          </div>
        </Panel>

        <Panel title="Closing band" description="The final full-width call to action.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Script line"
              value={settings.content.closingScript}
              onChange={(v) => updateContent("closingScript", v)}
              placeholder="somewhere in Djerba"
            />
            <Field
              label="Button label"
              value={settings.content.closingCta}
              onChange={(v) => updateContent("closingCta", v)}
              placeholder="Discover your stay"
            />
            <div className="sm:col-span-2">
              <Field
                label="Headline"
                value={settings.content.closingTitle}
                onChange={(v) => updateContent("closingTitle", v)}
                placeholder="Long lunches. Warm nights. Somewhere in Djerba."
              />
            </div>
            <div className="sm:col-span-2">
              <Field
                label="Subtext"
                value={settings.content.closingSubtitle}
                onChange={(v) => updateContent("closingSubtitle", v)}
                multiline
              />
            </div>
          </div>
        </Panel>

        <div className="flex items-center justify-between gap-3 rounded-lg border border-ink/[0.07] bg-cream/95 p-3 shadow-card">
          <p className="px-1 text-[11px] text-ink/40">
            {saved
              ? "Changes saved and live on the homepage."
              : "Empty text fields fall back to the built-in English/French copy."}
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
      </div>
    </div>
  );
}
