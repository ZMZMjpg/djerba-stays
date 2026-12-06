import { notFound } from "next/navigation";
import Link from "next/link";
import { getPropertyById } from "@/lib/properties";
import AdminPropertyForm from "@/components/AdminPropertyForm";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

interface EditPropertyPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPropertyPage({ params }: EditPropertyPageProps) {
  const { id } = await params;
  const property = await getPropertyById(id);

  if (!property) {
    notFound();
  }

  return (
    <div>
      <Link
        href="/admin/properties"
        className="group inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40 transition-colors hover:text-djerba"
      >
        <ArrowLeft size={12} className="transition-transform group-hover:-translate-x-0.5" />
        Houses
      </Link>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-ink/35">Editing</p>
          <h1 className="mt-2 font-serif text-[30px] leading-none text-ink">{property.name}</h1>
          <p className="mt-2 flex items-center gap-2 text-[12px] text-ink/45">
            <span
              className={
                "rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] " +
                (property.status === "published" ? "bg-sea/20 text-djerba" : "bg-ink/[0.05] text-ink/50")
              }
            >
              {property.status}
            </span>
            {property.location}
          </p>
        </div>

        <Link
          href={"/stays/" + property.slug}
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-md border border-ink/10 bg-white px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/60 transition-colors hover:border-djerba/30 hover:text-djerba"
        >
          View listing
          <ArrowUpRight size={12} />
        </Link>
      </div>

      <div className="mt-6">
        <AdminPropertyForm initialProperty={property} />
      </div>
    </div>
  );
}
