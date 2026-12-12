"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAllPropertiesForAdmin } from "@/lib/properties";
import { getAllInquiries } from "@/lib/admin-inquiries";
import type { Property, Inquiry } from "@/lib/types";
import { Home, MessageSquare, FileText, ArrowUpRight, Plus } from "lucide-react";

export default function AdminDashboardPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getAllPropertiesForAdmin(), getAllInquiries()]).then(([propertiesData, inquiriesData]) => {
      setProperties(propertiesData);
      setInquiries(inquiriesData);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-40 animate-pulse rounded-md bg-ink/[0.06]" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-lg bg-white/70" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="h-64 animate-pulse rounded-lg bg-white/70" />
          <div className="h-64 animate-pulse rounded-lg bg-white/70" />
        </div>
      </div>
    );
  }

  const published = properties.filter((p) => p.status === "published").length;
  const drafts = properties.filter((p) => p.status === "draft").length;
  const newInquiries = inquiries.filter((i) => i.status === "new").length;

  const stats = [
    { label: "Published houses", value: published, icon: Home, href: "/admin/properties" },
    { label: "In draft", value: drafts, icon: FileText, href: "/admin/properties" },
    { label: "New messages", value: newInquiries, icon: MessageSquare, href: "/admin/inquiries" },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-ink/35">Overview</p>
          <h1 className="mt-2 font-serif text-[30px] leading-none text-ink">Dashboard</h1>
          <p className="mt-2 text-[13px] text-ink/50">The whole island, at a glance.</p>
        </div>

        <Link
          href="/admin/properties/new"
          className="inline-flex items-center gap-2 rounded-md bg-djerba px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-cream transition-colors hover:bg-djerba-dark"
        >
          <Plus size={14} />
          Add house
        </Link>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3 sm:gap-4">
        {stats.map(({ label, value, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            className="group rounded-lg border border-ink/[0.07] bg-white p-5 shadow-[0_1px_2px_rgba(28,26,22,0.03)] transition-all duration-300 ease-smooth hover:-translate-y-0.5 hover:shadow-card"
          >
            <div className="flex items-start justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-shell text-djerba">
                <Icon size={16} />
              </span>
              <ArrowUpRight
                size={14}
                className="text-ink/20 transition-all duration-300 group-hover:text-djerba"
              />
            </div>
            <p className="mt-4 font-serif text-[34px] leading-none text-ink">{value}</p>
            <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.1em] text-ink/45">{label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="rounded-lg border border-ink/[0.07] bg-white">
          <div className="flex items-center justify-between border-b border-ink/[0.06] px-5 py-4">
            <div>
              <h2 className="font-serif text-[18px] leading-none text-ink">Recent messages</h2>
              <p className="mt-1.5 text-[11px] text-ink/40">The last few people who wrote in.</p>
            </div>
            <Link
              href="/admin/inquiries"
              className="text-[10px] font-semibold uppercase tracking-[0.12em] text-djerba hover:underline"
            >
              View all
            </Link>
          </div>

          <ul className="divide-y divide-ink/[0.05]">
            {inquiries.slice(0, 5).map((inquiry) => (
              <li key={inquiry.id}>
                <Link href="/admin/inquiries" className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-shell/60">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-shell text-[11px] font-semibold uppercase text-djerba">
                    {inquiry.name?.slice(0, 2) || "-"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium text-ink">{inquiry.name}</span>
                    <span className="block truncate text-[11.5px] text-ink/45">{inquiry.propertyName}</span>
                  </span>
                  {inquiry.status === "new" && (
                    <span className="shrink-0 rounded-full bg-sun/20 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-ink/60">
                      New
                    </span>
                  )}
                </Link>
              </li>
            ))}
            {inquiries.length === 0 && (
              <li className="px-5 py-10 text-center text-[12.5px] text-ink/40">No inquiries yet.</li>
            )}
          </ul>
        </section>

        <section className="rounded-lg border border-ink/[0.07] bg-white">
          <div className="flex items-center justify-between border-b border-ink/[0.06] px-5 py-4">
            <div>
              <h2 className="font-serif text-[18px] leading-none text-ink">Recent houses</h2>
              <p className="mt-1.5 text-[11px] text-ink/40">Newest additions to the collection.</p>
            </div>
            <Link
              href="/admin/properties"
              className="text-[10px] font-semibold uppercase tracking-[0.12em] text-djerba hover:underline"
            >
              View all
            </Link>
          </div>

          <ul className="divide-y divide-ink/[0.05]">
            {properties.slice(0, 5).map((property) => (
              <li key={property.id}>
                <Link
                  href={"/admin/properties/" + property.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-shell/60"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-medium text-ink">{property.name}</span>
                    <span className="block truncate text-[11.5px] text-ink/45">{property.location}</span>
                  </span>
                  <span
                    className={
                      "shrink-0 rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] " +
                      (property.status === "published" ? "bg-sea/20 text-djerba" : "bg-ink/[0.05] text-ink/45")
                    }
                  >
                    {property.status}
                  </span>
                </Link>
              </li>
            ))}
            {properties.length === 0 && (
              <li className="px-5 py-10 text-center text-[12.5px] text-ink/40">No properties yet.</li>
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
