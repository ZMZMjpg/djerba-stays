import Link from "next/link";
import { Instagram, Mail, Phone, ArrowUpRight } from "lucide-react";
import { getTranslator } from "@/lib/i18n-server";

export default async function Footer() {
  const { t } = await getTranslator();

  const exploreLinks = [
    { href: "/stays", label: t("footer.allStays") },
    { href: "/explore", label: t("nav.explore") },
    { href: "/about", label: t("footer.about") },
    { href: "/contact", label: t("nav.contact") },
  ];

  return (
    <footer className="relative overflow-hidden bg-djerba text-cream">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-sea/20 blur-3xl"
      />

      <div className="container-page relative grid gap-12 py-16 md:grid-cols-12 md:gap-8 md:py-20">
        <div className="md:col-span-5">
          <p className="font-hand text-4xl leading-none">Djerba Stays</p>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-cream/70">{t("footer.blurb")}</p>
          <a
            href="https://instagram.com/djerbastays"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex items-center gap-2 border-b border-cream/25 pb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-cream/80 transition-colors hover:border-cream hover:text-cream"
          >
            <Instagram size={14} />
            @djerbastays
          </a>
        </div>

        <div className="md:col-span-3">
          <p className="eyebrow text-cream/45">{t("footer.explore")}</p>
          <ul className="mt-5 space-y-3 text-sm">
            {exploreLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="group inline-flex items-center gap-1.5 text-cream/70 transition-colors hover:text-cream"
                >
                  {link.label}
                  <ArrowUpRight
                    size={13}
                    className="opacity-0 transition-all duration-300 ease-smooth group-hover:translate-x-0.5 group-hover:opacity-100"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-4">
          <p className="eyebrow text-cream/45">{t("footer.contact")}</p>
          <ul className="mt-5 space-y-3 text-sm">
            <li>
              <a
                href="tel:+21629253725"
                className="flex items-center gap-2.5 text-cream/70 transition-colors hover:text-cream"
              >
                <Phone size={15} className="text-sea" />
                +216 29 253 725
              </a>
            </li>
            <li>
              <a
                href="mailto:hello@djerbastays.com"
                className="flex items-center gap-2.5 text-cream/70 transition-colors hover:text-cream"
              >
                <Mail size={15} className="text-sea" />
                hello@djerbastays.com
              </a>
            </li>
            <li>
              <a
                href="https://instagram.com/djerbastays"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-cream/70 transition-colors hover:text-cream"
              >
                <Instagram size={15} className="text-sea" />
                @djerbastays
              </a>
            </li>
          </ul>

          <p className="mt-7 max-w-[15rem] font-serif text-[15px] italic leading-relaxed text-cream/50">
            {t("footer.island")}
          </p>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="container-page flex flex-col gap-2 py-6 text-[11px] uppercase tracking-[0.14em] text-cream/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Djerba Stays. {t("footer.rights")}
          </p>
          <p>Djerba · Tunisia</p>
        </div>
      </div>
    </footer>
  );
}
