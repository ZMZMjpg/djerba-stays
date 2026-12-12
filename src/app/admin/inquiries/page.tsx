"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getAllInquiries, setInquiryStatus } from "@/lib/admin-inquiries";
import type { Inquiry, InquiryStatus } from "@/lib/types";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { MessageCircle, Home, Search, ChevronDown, Mail, Phone, CalendarDays, Users, ArrowUpRight } from "lucide-react";

const statusOptions: InquiryStatus[] = ["new", "read", "replied", "archived"];

const statusStyles: Record<InquiryStatus, string> = {
  new: "bg-sun/25 text-ink/70",
  read: "bg-sea/20 text-djerba",
  replied: "bg-djerba/10 text-djerba",
  archived: "bg-ink/[0.05] text-ink/45",
};

type Filter = "all" | InquiryStatus;

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  async function load() {
    setLoading(true);
    const data = await getAllInquiries();
    setInquiries(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function updateStatus(id: string, status: InquiryStatus) {
    await setInquiryStatus(id, status);
    load();
  }

  async function openInquiry(inquiry: Inquiry) {
    setOpenId(openId === inquiry.id ? null : inquiry.id);
    if (inquiry.status === "new") {
      await updateStatus(inquiry.id, "read");
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inquiries.filter((inquiry) => {
      if (filter !== "all" && inquiry.status !== filter) return false;
      if (!q) return true;
      return (
        inquiry.name?.toLowerCase().includes(q) ||
        inquiry.propertyName?.toLowerCase().includes(q) ||
        inquiry.phone?.toLowerCase().includes(q) ||
        inquiry.email?.toLowerCase().includes(q)
      );
    });
  }, [inquiries, filter, query]);

  const newCount = inquiries.filter((i) => i.status === "new").length;

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: "All" },
    ...statusOptions.map((status) => ({ key: status as Filter, label: status })),
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-ink/35">Inbox</p>
          <h1 className="mt-2 font-serif text-[30px] leading-none text-ink">Messages</h1>
          <p className="mt-2 text-[13px] text-ink/50">
            {newCount > 0 ? `${newCount} unread ${newCount === 1 ? "enquiry" : "enquiries"}.` : "You're all caught up."}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/30" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, house or phone"
            aria-label="Search messages"
            className="field pl-9"
          />
        </div>

        <div className="hide-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {filters.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={
                "shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-semibold capitalize transition-colors duration-200 " +
                (filter === item.key
                  ? "bg-djerba text-cream"
                  : "border border-ink/10 bg-white text-ink/50 hover:text-ink")
              }
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        {loading &&
          [0, 1, 2].map((i) => <div key={i} className="h-[68px] animate-pulse rounded-lg bg-white/70" />)}

        {!loading && inquiries.length === 0 && (
          <div className="rounded-lg border border-dashed border-ink/10 bg-white/60 px-6 py-16 text-center">
            <p className="font-serif text-lg text-ink/70">No inquiries yet.</p>
            <p className="mt-2 text-[12.5px] text-ink/40">New messages from the site will appear here.</p>
          </div>
        )}

        {!loading && inquiries.length > 0 && filtered.length === 0 && (
          <div className="rounded-lg border border-dashed border-ink/10 bg-white/60 px-6 py-14 text-center">
            <p className="font-serif text-lg text-ink/70">Nothing here.</p>
            <p className="mt-2 text-[12.5px] text-ink/40">Try another filter or search term.</p>
          </div>
        )}

        {filtered.map((inquiry) => {
          const isOpen = openId === inquiry.id;
          const isGeneral = inquiry.propertyId === "general";
          const whatsappLink = buildWhatsAppLink({
            propertyName: inquiry.propertyName,
            checkIn: inquiry.checkIn,
            checkOut: inquiry.checkOut,
            guests: inquiry.guests,
          });

          return (
            <div
              key={inquiry.id}
              className={
                "overflow-hidden rounded-lg border bg-white transition-shadow duration-300 " +
                (isOpen ? "border-ink/[0.12] shadow-card" : "border-ink/[0.07]")
              }
            >
              <button
                onClick={() => openInquiry(inquiry)}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-shell/40 sm:px-5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-shell text-[11px] font-semibold uppercase text-djerba">
                  {inquiry.name?.slice(0, 2) || "-"}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="text-[13.5px] font-medium text-ink">{inquiry.name}</span>
                    <span className="text-[10.5px] text-ink/30">
                      {inquiry.checkIn && inquiry.checkOut ? `${inquiry.checkIn} → ${inquiry.checkOut}` : ""}
                    </span>
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-ink/45">
                    <Home size={11} className="shrink-0 text-djerba/40" />
                    <span className="truncate">
                      {isGeneral ? "General inquiry" : "Regarding: " + inquiry.propertyName}
                    </span>
                  </span>
                </span>

                <span className="flex shrink-0 items-center gap-2.5">
                  <span
                    className={
                      "hidden rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.08em] sm:inline-flex " +
                      statusStyles[inquiry.status]
                    }
                  >
                    {inquiry.status}
                  </span>
                  <ChevronDown
                    size={15}
                    className={
                      "text-ink/30 transition-transform duration-300 " + (isOpen ? "rotate-180" : "")
                    }
                  />
                </span>
              </button>

              {isOpen && (
                <div className="border-t border-ink/[0.06] px-4 py-4 text-[12.5px] sm:px-5">
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <p className="flex items-center gap-2">
                      <Phone size={13} className="shrink-0 text-ink/30" />
                      <a href={"tel:" + inquiry.phone} className="text-ink/80 hover:text-djerba">
                        {inquiry.phone}
                      </a>
                    </p>
                    {inquiry.email && (
                      <p className="flex items-center gap-2">
                        <Mail size={13} className="shrink-0 text-ink/30" />
                        <a href={"mailto:" + inquiry.email} className="truncate text-ink/80 hover:text-djerba">
                          {inquiry.email}
                        </a>
                      </p>
                    )}
                    {inquiry.checkIn && (
                      <p className="flex items-center gap-2 text-ink/60">
                        <CalendarDays size={13} className="shrink-0 text-ink/30" />
                        <span>
                          <span className="text-ink/40">Check-in: </span>
                          {inquiry.checkIn}
                        </span>
                      </p>
                    )}
                    {inquiry.checkOut && (
                      <p className="flex items-center gap-2 text-ink/60">
                        <CalendarDays size={13} className="shrink-0 text-ink/30" />
                        <span>
                          <span className="text-ink/40">Check-out: </span>
                          {inquiry.checkOut}
                        </span>
                      </p>
                    )}
                    {inquiry.guests > 0 && (
                      <p className="flex items-center gap-2 text-ink/60">
                        <Users size={13} className="shrink-0 text-ink/30" />
                        <span>
                          <span className="text-ink/40">Guests: </span>
                          {inquiry.guests}
                        </span>
                      </p>
                    )}
                  </div>

                  {inquiry.message && (
                    <p className="mt-3 rounded-md bg-shell/70 px-3.5 py-3 leading-relaxed text-ink/75">
                      {inquiry.message}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <a
                      href={whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-md bg-djerba px-3.5 py-2 text-[11px] font-semibold text-cream transition-colors hover:bg-djerba-dark"
                    >
                      <MessageCircle size={13} />
                      Reply on WhatsApp
                    </a>

                    {!isGeneral && (
                      <Link
                        href={"/admin/properties/" + inquiry.propertyId}
                        className="inline-flex items-center gap-1.5 rounded-md border border-ink/10 px-3.5 py-2 text-[11px] font-medium text-ink/60 transition-colors hover:border-djerba/30 hover:text-djerba"
                      >
                        View house
                        <ArrowUpRight size={12} />
                      </Link>
                    )}

                    <label className="ml-auto flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink/35">
                      Status
                      <select
                        value={inquiry.status}
                        onChange={(e) => updateStatus(inquiry.id, e.target.value as InquiryStatus)}
                        aria-label="Inquiry status"
                        className="cursor-pointer rounded-md border border-ink/10 bg-white px-2.5 py-1.5 text-[11px] font-medium capitalize text-ink/75"
                      >
                        {statusOptions.map((status) => (
                          <option key={status} value={status} className="capitalize">
                            {status}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
