"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Home,
  MessageSquare,
  LogOut,
  Palette,
  Image as ImageIcon,
  Compass,
  Tags,
  Database,
  Menu,
  X,
  ArrowUpRight,
} from "lucide-react";
import { signOut } from "@/lib/auth";
import { useAuth } from "@/context/AuthContext";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/properties", label: "Houses", icon: Home },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/database", label: "House & Owner Database", icon: Database },
  { href: "/admin/inquiries", label: "Messages", icon: MessageSquare },
  { href: "/admin/homepage", label: "Homepage", icon: Palette },
  { href: "/admin/images", label: "Site images", icon: ImageIcon },
  { href: "/admin/explore", label: "Explore Djerba", icon: Compass },
];

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(href + "/");
}

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  async function handleSignOut() {
    await signOut();
    router.push("/admin/login");
  }

  const nav = (
    <nav className="flex-1 space-y-1 px-3">
      <p className="px-3 pb-2 pt-4 text-[9px] font-semibold uppercase tracking-[0.2em] text-ink/30">Workspace</p>
      {links.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            className={
              "group flex items-center gap-3 rounded-md px-3 py-2.5 text-[13px] font-medium transition-all duration-300 ease-smooth " +
              (active
                ? "bg-djerba text-cream shadow-[0_10px_20px_-14px_rgba(13,110,168,0.9)]"
                : "text-ink/60 hover:bg-ink/[0.04] hover:text-ink")
            }
          >
            <Icon
              size={16}
              className={
                "shrink-0 " + (active ? "text-cream" : "text-ink/45 group-hover:text-djerba")
              }
            />
            <span className="leading-snug">{label}</span>
          </Link>
        );
      })}
    </nav>
  );

  const account = (
    <div className="border-t border-ink/[0.07] px-3 py-3">
      {user?.email && (
        <p className="mb-2 truncate px-3 text-[11px] text-ink/40" title={user.email}>
          {user.email}
        </p>
      )}
      <button
        type="button"
        onClick={handleSignOut}
        className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-[13px] font-medium text-ink/55 transition-colors hover:bg-ink/[0.04] hover:text-ink"
      >
        <LogOut size={16} className="text-ink/40" />
        Sign out
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-ink/[0.07] bg-cream md:flex">
        <div className="px-6 pb-4 pt-7">
          <Link href="/admin" className="flex items-baseline gap-2 font-hand text-[24px] leading-none text-djerba">
            Djerba Stays
            <span className="h-1 w-1 rounded-full bg-sun" />
          </Link>
          <p className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-ink/35">Admin workspace</p>
        </div>

        {nav}
        {account}

        <div className="border-t border-ink/[0.07] px-4 py-3">
          <Link
            href="/"
            target="_blank"
            className="group flex items-center justify-between rounded-md px-2 py-2 text-[11px] font-medium text-ink/45 transition-colors hover:text-djerba"
          >
            View live site
            <ArrowUpRight size={13} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-ink/[0.07] bg-cream/90 px-4 backdrop-blur-xl md:hidden">
        <Link href="/admin" className="font-hand text-[22px] leading-none text-djerba">
          Djerba Stays
        </Link>
        <button
          type="button"
          aria-label={open ? "Close admin menu" : "Open admin menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="flex h-9 w-9 items-center justify-center rounded-md border border-ink/10 text-ink/60"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Mobile drawer */}
      <div
        className={
          "fixed inset-0 z-40 bg-ink/30 transition-opacity duration-300 md:hidden " +
          (open ? "opacity-100" : "pointer-events-none opacity-0")
        }
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <aside
        className={
          "fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col border-r border-ink/[0.07] bg-cream transition-transform duration-400 ease-smooth md:hidden " +
          (open ? "translate-x-0" : "-translate-x-full")
        }
      >
        <div className="flex items-center justify-between px-5 pb-4 pt-5">
          <div>
            <p className="font-hand text-[23px] leading-none text-djerba">Djerba Stays</p>
            <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-ink/35">Admin</p>
          </div>
          <button
            type="button"
            aria-label="Close admin menu"
            onClick={() => setOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-ink/10 text-ink/50"
          >
            <X size={16} />
          </button>
        </div>
        {nav}
        {account}
      </aside>
    </>
  );
}
