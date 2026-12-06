"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Search, Pencil, Trash2, Eye, EyeOff, Check, X, CalendarClock } from "lucide-react";
import { getAllPropertiesForAdmin } from "@/lib/properties";
import {
  setPropertyStatus,
  setPropertyAvailability,
  setPropertyRented,
  deleteProperty,
} from "@/lib/admin-properties";
import type { Property } from "@/lib/types";

type StatusFilter = "all" | "published" | "draft";

export default function AdminPropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  async function load() {
    setLoading(true);
    const data = await getAllPropertiesForAdmin();
    setProperties(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function togglePublish(property: Property) {
    const nextStatus = property.status === "published" ? "draft" : "published";
    await setPropertyStatus(property.id, nextStatus);
    load();
  }

  async function toggleAvailability(property: Property) {
    const nextAvailable = property.available === false ? true : false;
    await setPropertyAvailability(property.id, nextAvailable);
    load();
  }

  async function toggleRented(property: Property) {
    if (property.rented) {
      await setPropertyRented(property.id, false);
      load();
      return;
    }

    const input = window.prompt(
      "Rented until when? Enter a date (YYYY-MM-DD). Leave empty if you prefer to set it later.",
      property.availableFrom || ""
    );
    if (input === null) return;
    await setPropertyRented(property.id, true, input.trim());
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this property? This cannot be undone.")) return;
    await deleteProperty(id);
    load();
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return properties.filter((property) => {
      if (statusFilter !== "all" && property.status !== statusFilter) return false;
      if (!q) return true;
      return (
        property.name?.toLowerCase().includes(q) ||
        property.location?.toLowerCase().includes(q) ||
        property.slug?.toLowerCase().includes(q)
      );
    });
  }, [properties, query, statusFilter]);

  const filters: { key: StatusFilter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "published", label: "Published" },
    { key: "draft", label: "Drafts" },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-ink/35">Collection</p>
          <h1 className="mt-2 font-serif text-[30px] leading-none text-ink">Houses</h1>
          <p className="mt-2 text-[13px] text-ink/50">
            {properties.length} {properties.length === 1 ? "house" : "houses"} in total.
          </p>
        </div>

        <Link
          href="/admin/properties/new"
          className="inline-flex items-center gap-2 rounded-md bg-djerba px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-cream transition-colors hover:bg-djerba-dark"
        >
          <Plus size={14} />
          Add house
        </Link>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/30" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or area"
            aria-label="Search houses"
            className="field pl-9"
          />
        </div>

        <div className="inline-flex rounded-md border border-ink/[0.08] bg-white p-0.5">
          {filters.map((filter) => (
            <button
              key={filter.key}
              type="button"
              onClick={() => setStatusFilter(filter.key)}
              className={
                "rounded-[6px] px-3 py-1.5 text-[11px] font-semibold transition-colors duration-200 " +
                (statusFilter === filter.key ? "bg-djerba text-cream" : "text-ink/50 hover:text-ink")
              }
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="mt-4 space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-[72px] animate-pulse rounded-lg bg-white/70" />
          ))}
        </div>
      ) : properties.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed border-ink/10 bg-white/60 px-6 py-16 text-center">
          <p className="font-serif text-lg text-ink/70">No properties yet.</p>
          <p className="mt-2 text-[12.5px] text-ink/40">Add your first house to get started.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed border-ink/10 bg-white/60 px-6 py-14 text-center">
          <p className="font-serif text-lg text-ink/70">Nothing matches that search.</p>
          <p className="mt-2 text-[12.5px] text-ink/40">Try a different name, area or status.</p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="mt-4 hidden overflow-hidden rounded-lg border border-ink/[0.07] bg-white md:block">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-ink/[0.06] text-[9px] uppercase tracking-[0.16em] text-ink/35">
                  <th className="px-5 py-3 font-semibold">House</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Visibility</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((property) => {
                  const isHidden = property.available === false;
                  const isRented = property.rented === true;
                  return (
                    <tr
                      key={property.id}
                      className="border-b border-ink/[0.04] transition-colors last:border-0 hover:bg-shell/50"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-md bg-sand">
                            {property.media?.coverImage && (
                              <Image
                                src={property.media.coverImage}
                                alt={property.name}
                                fill
                                sizes="56px"
                                className="object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-ink">{property.name}</p>
                            <p className="truncate text-[11.5px] text-ink/45">{property.location}</p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-ink/70">{property.price} TND</td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            "inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] " +
                            (property.status === "published"
                              ? "bg-sea/20 text-djerba"
                              : "bg-ink/[0.05] text-ink/50")
                          }
                        >
                          {property.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] " +
                            (isHidden
                              ? "bg-terracotta/10 text-terracotta"
                              : isRented
                                ? "bg-sun/20 text-ink/70"
                                : "bg-ink/[0.05] text-ink/45")
                          }
                        >
                          {isHidden ? <EyeOff size={10} /> : isRented ? <CalendarClock size={10} /> : <Eye size={10} />}
                          {isHidden ? "hidden" : isRented ? "rented" : "visible"}
                        </span>
                        {isRented && property.availableFrom && (
                          <p className="mt-1 text-[10px] text-ink/40">from {property.availableFrom}</p>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={"/admin/properties/" + property.id}
                            title="Edit house"
                            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-medium text-djerba transition-colors hover:bg-djerba/[0.07]"
                          >
                            <Pencil size={13} />
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => togglePublish(property)}
                            title={property.status === "published" ? "Unpublish" : "Publish"}
                            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-medium text-ink/55 transition-colors hover:bg-ink/[0.04] hover:text-ink"
                          >
                            {property.status === "published" ? <X size={13} /> : <Check size={13} />}
                            {property.status === "published" ? "Unpublish" : "Publish"}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleAvailability(property)}
                            title={isHidden ? "Show again" : "Hide (guest staying)"}
                            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-medium text-ink/55 transition-colors hover:bg-ink/[0.04] hover:text-ink"
                          >
                            {isHidden ? <Eye size={13} /> : <EyeOff size={13} />}
                            {isHidden ? "Show" : "Hide"}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleRented(property)}
                            title={isRented ? "Mark as available" : "Mark as rented"}
                            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-medium text-ink/55 transition-colors hover:bg-ink/[0.04] hover:text-ink"
                          >
                            <CalendarClock size={13} />
                            {isRented ? "Available" : "Rented"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(property.id)}
                            title="Delete house"
                            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-medium text-terracotta/80 transition-colors hover:bg-terracotta/[0.07] hover:text-terracotta"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="mt-4 space-y-3 md:hidden">
            {filtered.map((property) => {
              const isHidden = property.available === false;
              const isRented = property.rented === true;
              return (
                <div key={property.id} className="rounded-lg border border-ink/[0.07] bg-white p-3">
                  <div className="flex gap-3">
                    <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-md bg-sand">
                      {property.media?.coverImage && (
                        <Image
                          src={property.media.coverImage}
                          alt={property.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-medium text-ink">{property.name}</p>
                      <p className="truncate text-[11.5px] text-ink/45">{property.location}</p>
                      <p className="mt-1 text-[11.5px] text-ink/60">{property.price} TND / night</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <span
                          className={
                            "rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] " +
                            (property.status === "published" ? "bg-sea/20 text-djerba" : "bg-ink/[0.05] text-ink/50")
                          }
                        >
                          {property.status}
                        </span>
                        <span
                          className={
                            "rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] " +
                            (isHidden
                              ? "bg-terracotta/10 text-terracotta"
                              : isRented
                                ? "bg-sun/20 text-ink/70"
                                : "bg-ink/[0.05] text-ink/45")
                          }
                        >
                          {isHidden ? "hidden" : isRented ? "rented" : "visible"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-1.5 border-t border-ink/[0.05] pt-3">
                    <Link
                      href={"/admin/properties/" + property.id}
                      className="flex items-center justify-center gap-1.5 rounded-md bg-shell px-2 py-2 text-[11px] font-medium text-djerba"
                    >
                      <Pencil size={12} /> Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => togglePublish(property)}
                      className="flex items-center justify-center gap-1.5 rounded-md bg-shell px-2 py-2 text-[11px] font-medium text-ink/65"
                    >
                      {property.status === "published" ? <X size={12} /> : <Check size={12} />}
                      {property.status === "published" ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleAvailability(property)}
                      className="flex items-center justify-center gap-1.5 rounded-md bg-shell px-2 py-2 text-[11px] font-medium text-ink/65"
                    >
                      {isHidden ? <Eye size={12} /> : <EyeOff size={12} />}
                      {isHidden ? "Show again" : "Hide"}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleRented(property)}
                      className="flex items-center justify-center gap-1.5 rounded-md bg-shell px-2 py-2 text-[11px] font-medium text-ink/65"
                    >
                      <CalendarClock size={12} />
                      {isRented ? "Available" : "Rented"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(property.id)}
                      className="flex items-center justify-center gap-1.5 rounded-md bg-terracotta/[0.07] px-2 py-2 text-[11px] font-medium text-terracotta"
                    >
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
