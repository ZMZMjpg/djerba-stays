"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getCategoryById } from "@/lib/explore";
import AdminExploreForm from "@/components/AdminExploreForm";
import type { ExploreCategory } from "@/lib/types";
import { ArrowLeft } from "lucide-react";

export default function EditExploreCategoryPage() {
  const params = useParams();
  const id = params.id as string;
  const [category, setCategory] = useState<ExploreCategory | null | undefined>(undefined);

  useEffect(() => {
    getCategoryById(id).then(setCategory);
  }, [id]);

  if (category === undefined) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-28 animate-pulse rounded bg-ink/[0.06]" />
        <div className="h-9 w-56 animate-pulse rounded bg-ink/[0.06]" />
        <div className="h-72 animate-pulse rounded-lg bg-white/70" />
      </div>
    );
  }

  if (category === null) {
    return (
      <div className="rounded-lg border border-ink/[0.07] bg-white px-6 py-14 text-center">
        <p className="font-serif text-lg text-ink/70">Category not found.</p>
        <Link
          href="/admin/explore"
          className="mt-4 inline-block text-[11px] font-semibold uppercase tracking-[0.12em] text-djerba hover:underline"
        >
          Back to Explore Djerba
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link
        href="/admin/explore"
        className="group inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40 transition-colors hover:text-djerba"
      >
        <ArrowLeft size={12} className="transition-transform group-hover:-translate-x-0.5" />
        Explore Djerba
      </Link>

      <p className="mt-6 text-[9px] font-semibold uppercase tracking-[0.22em] text-ink/35">Editing</p>
      <h1 className="mt-2 font-serif text-[30px] leading-none text-ink">{category.title}</h1>
      <p className="mt-2 flex items-center gap-2 text-[12px] text-ink/45">
        <span
          className={
            "rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] " +
            (category.published ? "bg-sea/20 text-djerba" : "bg-ink/[0.05] text-ink/50")
          }
        >
          {category.published ? "published" : "draft"}
        </span>
        /explore/{category.slug}
      </p>

      <div className="mt-6">
        <AdminExploreForm initialCategory={category} />
      </div>
    </div>
  );
}
