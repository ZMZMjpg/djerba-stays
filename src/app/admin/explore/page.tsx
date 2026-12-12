"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Pencil, Trash2, Compass } from "lucide-react";
import { getAllCategoriesForAdmin, deleteCategory } from "@/lib/explore";
import type { ExploreCategory } from "@/lib/types";

export default function AdminExplorePage() {
  const [categories, setCategories] = useState<ExploreCategory[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const data = await getAllCategoriesForAdmin();
    setCategories(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Delete this category? This cannot be undone.")) return;
    await deleteCategory(id);
    load();
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-ink/35">Island guide</p>
          <h1 className="mt-2 font-serif text-[30px] leading-none text-ink">Explore Djerba</h1>
          <p className="mt-2 text-[13px] text-ink/50">
            {categories.length} {categories.length === 1 ? "category" : "categories"} in the guide.
          </p>
        </div>

        <Link
          href="/admin/explore/new"
          className="inline-flex items-center gap-2 rounded-md bg-djerba px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-cream transition-colors hover:bg-djerba-dark"
        >
          <Plus size={14} />
          Add category
        </Link>
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="space-y-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[76px] animate-pulse rounded-lg bg-white/70" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-lg border border-dashed border-ink/10 bg-white/60 px-6 py-16 text-center">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-shell text-djerba/50">
              <Compass size={19} />
            </span>
            <p className="mt-4 font-serif text-lg text-ink/70">No categories yet.</p>
            <p className="mt-2 text-[12.5px] text-ink/40">Add restaurants, beaches, transport, or anything worth sharing.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-ink/[0.07] bg-white">
            {categories.map((category) => (
              <div
                key={category.id}
                className="flex flex-wrap items-center gap-3 border-b border-ink/[0.05] px-4 py-3 transition-colors last:border-0 hover:bg-shell/50 sm:flex-nowrap sm:px-5"
              >
                <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-md bg-sand">
                  {category.coverImage ? (
                    <Image
                      src={category.coverImage}
                      alt={category.title}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-ink/20">
                      <Compass size={16} />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-medium text-ink">{category.title}</p>
                  <p className="truncate text-[11.5px] text-ink/45">{category.summary}</p>
                </div>

                <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.1em]">
                  <span className="rounded-full bg-shell px-2 py-0.5 text-ink/45">#{category.order}</span>
                  <span
                    className={
                      "rounded-full px-2 py-0.5 " +
                      (category.published ? "bg-sea/20 text-djerba" : "bg-ink/[0.05] text-ink/50")
                    }
                  >
                    {category.published ? "published" : "draft"}
                  </span>
                </div>

                <div className="flex w-full items-center justify-end gap-1.5 sm:w-auto">
                  <Link
                    href={"/admin/explore/" + category.id}
                    className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-medium text-djerba transition-colors hover:bg-djerba/[0.07]"
                  >
                    <Pencil size={12} />
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(category.id)}
                    className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-medium text-terracotta/80 transition-colors hover:bg-terracotta/[0.07] hover:text-terracotta"
                  >
                    <Trash2 size={12} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
