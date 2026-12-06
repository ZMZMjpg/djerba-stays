import Link from "next/link";
import AdminPropertyForm from "@/components/AdminPropertyForm";
import { ArrowLeft } from "lucide-react";

export default function NewPropertyPage() {
  return (
    <div>
      <Link
        href="/admin/properties"
        className="group inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40 transition-colors hover:text-djerba"
      >
        <ArrowLeft size={12} className="transition-transform group-hover:-translate-x-0.5" />
        Houses
      </Link>

      <p className="mt-6 text-[9px] font-semibold uppercase tracking-[0.22em] text-ink/35">New listing</p>
      <h1 className="mt-2 font-serif text-[30px] leading-none text-ink">Add house</h1>
      <p className="mt-2 text-[13px] text-ink/50">
        New properties are saved as drafts until you publish them.
      </p>

      <div className="mt-6">
        <AdminPropertyForm />
      </div>
    </div>
  );
}
