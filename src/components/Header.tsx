"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { LanguageSwitcher, useLang } from "@/context/LanguageContext";

const navLinks = [
  { href: "/stays", key: "nav.stays" },
  { href: "/explore", key: "nav.explore" },
  { href: "/about", key: "nav.about" },
  { href: "/contact", key: "nav.contact" },
];

export default function Header({ transparentAtTop = false }: { transparentAtTop?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { t } = useLang();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const solid = scrolled || mobileOpen || !transparentAtTop;

  return (
    <>
      <header
        className={
          "fixed inset-x-0 top-0 z-40 transition-all duration-500 ease-smooth " +
          (solid
            ? "border-b border-ink/[0.06] bg-cream/90 backdrop-blur-xl supports-[backdrop-filter]:bg-cream/80"
            : "bg-gradient-to-b from-ink/35 via-ink/10 to-transparent")
        }
      >
        <div className="container-page flex h-[72px] items-center justify-between gap-6 md:h-[84px]">
          <Link
            href="/"
            aria-label="Djerba Stays — home"
            className={
              "flex items-baseline gap-2 font-hand text-[26px] leading-none transition-colors duration-300 md:text-[28px] " +
              (solid ? "text-djerba" : "text-cream")
            }
          >
            Djerba Stays
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sun" />
          </Link>

          <nav className="hidden items-center gap-9 md:flex">
            {navLinks.map((link) => {
              const active = pathname === link.href || pathname.startsWith(link.href + "/");
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={
                    "group relative py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors duration-300 " +
                    (solid
                      ? active
                        ? "text-djerba"
                        : "text-ink/60 hover:text-ink"
                      : active
                        ? "text-cream"
                        : "text-cream/70 hover:text-cream")
                  }
                >
                  {t(link.key)}
                  <span
                    className={
                      "absolute -bottom-0.5 left-0 h-px bg-current transition-all duration-400 ease-smooth " +
                      (active ? "w-full" : "w-0 group-hover:w-full")
                    }
                  />
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-4 md:flex">
            <LanguageSwitcher tone={solid ? "light" : "dark"} />
            <Link
              href="/stays"
              className={
                "group inline-flex items-center gap-1.5 rounded-md px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-all duration-300 ease-smooth " +
                (solid ? "bg-ocean text-cream hover:bg-ocean-dark" : "bg-cream text-djerba hover:bg-sand")
              }
            >
              {t("nav.discover")}
              <ArrowUpRight
                size={14}
                className="transition-transform duration-300 ease-smooth group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          <div className="relative z-50 flex items-center gap-3 md:hidden">
            <LanguageSwitcher tone={solid ? "light" : "dark"} />
            <button
              type="button"
              aria-label={mobileOpen ? t("nav.menuClose") : t("nav.menuOpen")}
              aria-expanded={mobileOpen}
              className={"transition-colors " + (solid ? "text-ink" : "text-cream")}
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer, kept outside the header so it can cover the viewport */}
      <div
        className={
          "fixed inset-0 z-30 bg-cream transition-all duration-400 ease-smooth md:hidden " +
          (mobileOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0")
        }
      >
        <div className="flex h-full flex-col justify-between overflow-y-auto px-6 pb-10 pt-[88px]">
          <nav className="flex flex-col">
            {navLinks.map((link, index) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                style={{ transitionDelay: mobileOpen ? 80 + index * 45 + "ms" : "0ms" }}
                className={
                  "flex items-baseline justify-between border-b border-ink/[0.07] py-5 font-serif text-[28px] text-ink transition-all duration-500 ease-smooth " +
                  (mobileOpen ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0")
                }
              >
                {t(link.key)}
                <span className="font-hand text-base text-djerba/70">0{index + 1}</span>
              </Link>
            ))}
          </nav>

          <div
            style={{ transitionDelay: mobileOpen ? "300ms" : "0ms" }}
            className={
              "mt-10 transition-all duration-500 ease-smooth " +
              (mobileOpen ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0")
            }
          >
            <div className="mb-5 flex justify-center">
              <LanguageSwitcher />
            </div>

            <Link
              href="/stays"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-ocean px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-cream"
            >
              {t("nav.discover")}
              <ArrowUpRight size={15} />
            </Link>

            <div className="mt-8 space-y-2 text-sm text-ink/55">
              <p className="hand-annotation text-[19px]">see you in Djerba</p>
              <a href="tel:+21629253725" className="block hover:text-djerba">
                +216 29 253 725
              </a>
              <a href="mailto:hello@djerbastays.com" className="block hover:text-djerba">
                hello@djerbastays.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
