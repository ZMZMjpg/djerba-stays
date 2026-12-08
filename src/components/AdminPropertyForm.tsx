"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { X, Upload, ImagePlus, Film, Check, AlertCircle, Star } from "lucide-react";
import { createProperty, updateProperty } from "@/lib/admin-properties";
import { uploadPropertyMedia } from "@/lib/storage-upload";
import { getPublicCategories } from "@/lib/categories";
import type { Amenity, Property, PropertyType, StayCategory } from "@/lib/types";

const propertyTypes: PropertyType[] = ["villa", "house", "apartment", "traditional", "guesthouse"];

const allAmenities: Amenity[] = [
  "pool",
  "air-conditioning",
  "wifi",
  "parking",
  "bbq",
  "garden",
  "kitchen",
  "washing-machine",
  "sea-view",
  "beach-nearby",
];

function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function Section({
  step,
  title,
  description,
  children,
}: {
  step: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-ink/[0.07] bg-white">
      <div className="flex items-start gap-3 border-b border-ink/[0.06] px-5 py-4">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-shell font-serif text-[11px] text-djerba">
          {step}
        </span>
        <div>
          <h2 className="font-serif text-[19px] leading-tight text-ink">{title}</h2>
          {description && <p className="mt-1 text-[11.5px] leading-relaxed text-ink/45">{description}</p>}
        </div>
      </div>
      <div className="px-5 py-5">{children}</div>
    </section>
  );
}

interface AdminPropertyFormProps {
  initialProperty?: Property;
}

export default function AdminPropertyForm({ initialProperty }: AdminPropertyFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialProperty);

  const [name, setName] = useState(initialProperty?.name ?? "");
  const [location, setLocation] = useState(initialProperty?.location ?? "");
  const [latitude, setLatitude] = useState(initialProperty?.latitude?.toString() ?? "");
  const [longitude, setLongitude] = useState(initialProperty?.longitude?.toString() ?? "");
  const [shortDescription, setShortDescription] = useState(initialProperty?.shortDescription ?? "");
  const [description, setDescription] = useState(initialProperty?.description ?? "");
  const [price, setPrice] = useState(initialProperty?.price?.toString() ?? "");
  const [guests, setGuests] = useState(initialProperty?.guests?.toString() ?? "");
  const [bedrooms, setBedrooms] = useState(initialProperty?.bedrooms?.toString() ?? "");
  const [bathrooms, setBathrooms] = useState(initialProperty?.bathrooms?.toString() ?? "");
  const [propertyType, setPropertyType] = useState<PropertyType>(initialProperty?.propertyType ?? "villa");
  const [amenities, setAmenities] = useState<Amenity[]>(initialProperty?.amenities ?? []);
  const [categories, setCategories] = useState<StayCategory[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(initialProperty?.categories ?? []);
  const [featured, setFeatured] = useState(initialProperty?.featured ?? false);
  const [rented, setRented] = useState(initialProperty?.rented ?? false);
  const [availableFrom, setAvailableFrom] = useState(initialProperty?.availableFrom ?? "");
  const [coverImage, setCoverImage] = useState(initialProperty?.media.coverImage ?? "");
  const [images, setImages] = useState<string[]>(initialProperty?.media.images ?? []);
  const [videos, setVideos] = useState<string[]>(initialProperty?.media.videos ?? []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const workingId = initialProperty?.id ?? "temp-" + Date.now();

  useEffect(() => {
    getPublicCategories().then(setCategories);
  }, []);

  function toggleAmenity(amenity: Amenity) {
    setAmenities((prev) => (prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]));
  }

  function toggleCategory(slug: string) {
    setSelectedCategories((prev) =>
      prev.includes(slug) ? prev.filter((entry) => entry !== slug) : [...prev, slug]
    );
  }

  async function handleCoverUpload(file: File) {
    setUploading(true);
    setError("");
    try {
      const url = await uploadPropertyMedia(workingId, "images", file);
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
      const url = await uploadPropertyMedia(workingId, "images", file);
      setImages((prev) => [...prev, url]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleVideoUpload(file: File) {
    setUploading(true);
    setError("");
    try {
      const url = await uploadPropertyMedia(workingId, "videos", file);
      setVideos((prev) => [...prev, url]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Video upload failed. Please try again.");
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

    const priceValue = Number(price);
    const guestsValue = Number(guests);
    const bedroomsValue = Number(bedrooms);
    const bathroomsValue = Number(bathrooms);
    if (!name.trim() || !location.trim() || !shortDescription.trim() || !description.trim()) {
      setError("Please fill in the name, location and both descriptions.");
      return;
    }
    if (!Number.isFinite(priceValue) || priceValue <= 0 || priceValue > 1_000_000) {
      setError("Price must be a number between 1 and 1,000,000 TND.");
      return;
    }
    if (!Number.isInteger(guestsValue) || guestsValue < 1 || guestsValue > 30) {
      setError("Guests must be a whole number between 1 and 30.");
      return;
    }
    if (!Number.isInteger(bedroomsValue) || bedroomsValue < 1 || bedroomsValue > 30) {
      setError("Bedrooms must be a whole number between 1 and 30.");
      return;
    }
    if (!Number.isInteger(bathroomsValue) || bathroomsValue < 1 || bathroomsValue > 30) {
      setError("Bathrooms must be a whole number between 1 and 30.");
      return;
    }
    if (rented && availableFrom && !/^\d{4}-\d{2}-\d{2}$/.test(availableFrom)) {
      setError("Please pick a valid date for when the house is free again.");
      return;
    }

    setSaving(true);

    const payload = {
      name,
      slug: slugify(name),
      location,
      latitude: latitude ? Number(latitude) : undefined,
      longitude: longitude ? Number(longitude) : undefined,
      description: description.trim(),
      shortDescription: shortDescription.trim(),
      price: priceValue,
      guests: guestsValue,
      bedrooms: bedroomsValue,
      bathrooms: bathroomsValue,
      propertyType,
      amenities,
      categories: selectedCategories,
      media: { coverImage, images, videos },
      featured,
      status: initialProperty?.status ?? ("draft" as const),
      available: initialProperty?.available ?? true,
      rented,
      availableFrom: rented ? availableFrom : "",
    };

    try {
      if (isEditing && initialProperty) {
        await updateProperty(initialProperty.id, payload);
      } else {
        await createProperty(payload);
      }
      router.push("/admin/properties");
    } catch {
      setError("Could not save this property. Please try again.");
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

      <Section step="01" title="Basic information" description="Name, area and the map coordinates used by map search.">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="prop-name" className="field-label">
              Property name
            </label>
            <input
              id="prop-name"
              required
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Dar Nour"
              className="field"
            />
          </div>
          <div>
            <label htmlFor="prop-location" className="field-label">
              Location
            </label>
            <input
              id="prop-location"
              required
              maxLength={80}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Midoun, Djerba"
              className="field"
            />
          </div>
          <div>
            <label htmlFor="prop-type" className="field-label">
              Property type
            </label>
            <select
              id="prop-type"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value as PropertyType)}
              className="field capitalize"
            >
              {propertyTypes.map((type) => (
                <option key={type} value={type} className="capitalize">
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="prop-lat" className="field-label">
              Latitude <span className="normal-case tracking-normal text-ink/30">(optional)</span>
            </label>
            <input
              id="prop-lat"
              type="number"
              step="any"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="33.8076"
              className="field"
            />
          </div>
          <div>
            <label htmlFor="prop-lng" className="field-label">
              Longitude <span className="normal-case tracking-normal text-ink/30">(optional)</span>
            </label>
            <input
              id="prop-lng"
              type="number"
              step="any"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="10.8451"
              className="field"
            />
          </div>
        </div>
      </Section>

      <Section step="02" title="Details" description="Price per night and what the house comfortably holds.">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label htmlFor="prop-price" className="field-label">
              Price / night
            </label>
            <div className="relative">
              <input
                id="prop-price"
                required
                type="number"
                min={1}
                max={1000000}
                step={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="450"
                className="field pr-12"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink/30">
                TND
              </span>
            </div>
          </div>
          <div>
            <label htmlFor="prop-guests" className="field-label">
              Guests
            </label>
            <input
              id="prop-guests"
              required
              type="number"
              min={1}
              max={30}
              step={1}
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              placeholder="6"
              className="field"
            />
          </div>
          <div>
            <label htmlFor="prop-bedrooms" className="field-label">
              Bedrooms
            </label>
            <input
              id="prop-bedrooms"
              required
              type="number"
              min={1}
              max={30}
              step={1}
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
              placeholder="3"
              className="field"
            />
          </div>
          <div>
            <label htmlFor="prop-bathrooms" className="field-label">
              Bathrooms
            </label>
            <input
              id="prop-bathrooms"
              required
              type="number"
              min={1}
              max={30}
              step={1}
              value={bathrooms}
              onChange={(e) => setBathrooms(e.target.value)}
              placeholder="2"
              className="field"
            />
          </div>
        </div>

        <div className="mt-5 rounded-md border border-ink/[0.07] bg-shell/60 px-4 py-3.5">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={rented}
              onChange={(e) => setRented(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-ocean"
            />
            <span>
              <span className="block text-[12.5px] font-medium text-ink">Currently rented</span>
              <span className="mt-0.5 block text-[11px] leading-relaxed text-ink/45">
                The house stays visible on the site with a &ldquo;Rented&rdquo; notice so guests can still see it and
                plan for the date it frees up.
              </span>
            </span>
          </label>

          {rented && (
            <div className="mt-3 border-t border-ink/[0.06] pt-3">
              <label htmlFor="prop-available-from" className="field-label">
                Available again from
              </label>
              <input
                id="prop-available-from"
                type="date"
                value={availableFrom}
                onChange={(e) => setAvailableFrom(e.target.value)}
                className="field max-w-[220px]"
              />
              <p className="mt-1.5 text-[10.5px] text-ink/40">
                Shown to guests as &ldquo;Rented until …&rdquo; on the house card and page.
              </p>
            </div>
          )}
        </div>
      </Section>

      <Section step="03" title="Description" description="The short line appears in listings and search results.">
        <div>
          <label htmlFor="prop-short" className="field-label">
            Short description
          </label>
          <input
                          id="prop-short"
              required
              maxLength={160}
              value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="A quiet whitewashed villa with a pool, minutes from the beach."
            className="field"
          />
        </div>
        <div className="mt-4">
          <label htmlFor="prop-description" className="field-label">
            Full description
          </label>
          <textarea
            id="prop-description"
            required
            maxLength={4000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tell guests about the house, the garden, the mornings..."
            rows={7}
            className="field resize-y leading-relaxed"
          />
        </div>
      </Section>

      <Section step="04" title="Amenities" description="These power the site filters and the property page.">
        <div className="flex flex-wrap gap-2">
          {allAmenities.map((amenity) => {
            const selected = amenities.includes(amenity);
            return (
              <button
                key={amenity}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleAmenity(amenity)}
                className={
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-medium capitalize transition-all duration-200 " +
                  (selected
                    ? "border-djerba bg-djerba text-cream"
                    : "border-ink/10 bg-white text-ink/60 hover:border-djerba/30 hover:text-djerba")
                }
              >
                {selected && <Check size={11} />}
                {amenity.replace(/-/g, " ")}
              </button>
            );
          })}
        </div>

        <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-md border border-ink/[0.07] bg-shell/60 px-4 py-3">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-ocean"
          />
          <span>
            <span className="flex items-center gap-1.5 text-[12.5px] font-medium text-ink">
              <Star size={13} className="text-sun" />
              Show in &ldquo;Featured stays&rdquo; on the homepage
            </span>
            <span className="mt-0.5 block text-[11px] text-ink/45">
              Featured houses are highlighted on the homepage when published.
            </span>
          </span>
        </label>
      </Section>

      <Section
        step="05"
        title="Categories"
        description="Where this house appears when a guest taps a category on the homepage. Pick one or more."
      >
        {categories.length === 0 ? (
          <p className="text-[12px] text-ink/45">No categories yet. Add them from the Categories page.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const selected = selectedCategories.includes(category.slug);
              return (
                <button
                  key={category.slug}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleCategory(category.slug)}
                  className={
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-medium transition-all duration-200 " +
                    (selected
                      ? "border-djerba bg-djerba text-cream"
                      : "border-ink/10 bg-white text-ink/60 hover:border-djerba/30 hover:text-djerba")
                  }
                >
                  {selected && <Check size={11} />}
                  {category.label || category.slug}
                </button>
              );
            })}
          </div>
        )}

        <p className="mt-3 text-[10.5px] leading-relaxed text-ink/40">
          Leave every chip unselected to keep using the automatic rules (pool, beach, family, type, price).
        </p>
      </Section>

      <Section step="06" title="Photos & video" description="The cover image is used on cards, listings and social previews.">
        <div>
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

            <div className="flex flex-col gap-2">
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
              <p className="max-w-[220px] text-[10.5px] leading-relaxed text-ink/40">
                A cover image is required before the house can be saved.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-ink/[0.06] pt-5">
          <div className="flex items-center justify-between">
            <p className="field-label mb-0">Gallery images</p>
            <span className="text-[10.5px] text-ink/35">{images.length} uploaded</span>
          </div>

          {images.length > 0 && (
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {images.map((src, index) => (
                <div
                  key={src}
                  className="group relative aspect-square overflow-hidden rounded-md border border-ink/[0.06] bg-sand"
                >
                  <Image src={src} alt={`Gallery ${index + 1}`} fill sizes="120px" className="object-cover" />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((i) => i !== src))}
                    aria-label={`Remove gallery image ${index + 1}`}
                    className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink/60 text-cream opacity-0 backdrop-blur-sm transition-opacity hover:bg-ink/80 group-hover:opacity-100 focus-visible:opacity-100"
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

        <div className="mt-6 border-t border-ink/[0.06] pt-5">
          <p className="field-label">Video</p>
          {videos.length > 0 && (
            <ul className="mt-2 space-y-1.5">
              {videos.map((url) => (
                <li
                  key={url}
                  className="flex items-center gap-2 rounded-md border border-ink/[0.07] bg-shell/50 px-3 py-2 text-[11px] text-ink/60"
                >
                  <Film size={13} className="shrink-0 text-djerba/50" />
                  <span className="min-w-0 flex-1 truncate">{url}</span>
                  <button
                    type="button"
                    onClick={() => setVideos((prev) => prev.filter((v) => v !== url))}
                    aria-label="Remove video"
                    className="shrink-0 text-terracotta/70 transition-colors hover:text-terracotta"
                  >
                    <X size={13} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <label className="mt-2 flex w-fit cursor-pointer items-center gap-2 rounded-md border border-ink/15 bg-white px-4 py-2.5 text-[11px] font-semibold text-ink/65 transition-colors hover:border-djerba/30 hover:text-djerba">
            <Film size={13} />
            Upload video
            <input
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleVideoUpload(e.target.files[0])}
            />
          </label>
        </div>

        {uploading && (
          <p className="mt-4 flex items-center gap-2 text-[11px] font-medium text-djerba">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-djerba" />
            Uploading...
          </p>
        )}
      </Section>

      <div className="sticky bottom-4 z-10 flex flex-col-reverse gap-2 rounded-lg border border-ink/[0.07] bg-cream/95 p-3 shadow-card backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="px-1 text-[11px] text-ink/40">
          {initialProperty
            ? "Changes are live for visitors as soon as you save."
            : "Saved as a draft — publish it from the Houses list."}
        </p>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/properties"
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
            {saving ? "Saving..." : isEditing ? "Save changes" : "Create property"}
          </button>
        </div>
      </div>
    </form>
  );
}
