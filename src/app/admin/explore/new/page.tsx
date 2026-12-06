import Link from "next/link";
import AdminExploreForm from "@/components/AdminExploreForm";
import { ArrowLeft } from "lucide-react";

export default function NewExploreCategoryPage() {
  return (
    <div>
      <Link
        href="/admin/explore"
        className="group inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40 transition-colors hover:text-djerba"
      >
        <ArrowLeft size={12} className="transition-transform group-hover:-translate-x-0.5" />
        Explore Djerba
      </Link>

      <p className="mt-6 text-[9px] font-semibold uppercase tracking-[0.22em] text-ink/35">New entry</p>
      <h1 className="mt-2 font-serif text-[30px] leading-none text-ink">Add category</h1>
      <p className="mt-2 text-[13px] text-ink/50">
        New categories are saved unpublished until you check &ldquo;Published&rdquo;.
      </p>

      <div className="mt-6">
        <AdminExploreForm />
      </div>
    </div>
  );
}
