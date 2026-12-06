import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ContactForm from "@/components/ContactForm";
import { MessageCircle, Mail, Phone } from "lucide-react";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { getTranslator } from "@/lib/i18n-server";

export const metadata = {
  title: "Contact",
  description: "Get in touch with Djerba Stays about a property or a stay.",
};

export default async function ContactPage() {
  const { t } = await getTranslator();
  const whatsappLink = buildWhatsAppLink({ propertyName: "a stay" });

  const channels = [
    { href: whatsappLink, icon: MessageCircle, label: "WhatsApp", value: "+216 29 253 725", external: true },
    { href: "mailto:hello@djerbastays.com", icon: Mail, label: "Email", value: "hello@djerbastays.com", external: false },
    { href: "tel:+21629253725", icon: Phone, label: t("footer.contact"), value: "+216 29 253 725", external: false },
  ];

  return (
    <>
      <Header />
      <main className="pb-24 pt-[96px] md:pt-[112px]">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <p className="hand-annotation">{t("contact.script")}</p>
            <h1 className="mt-2 text-display-md text-ink">{t("contact.title")}</h1>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink/60">{t("contact.sub")}</p>

            <div className="mt-8 rounded-lg border border-ink/[0.08] bg-white p-6 shadow-card sm:p-7">
              <ContactForm />
            </div>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <p className="eyebrow text-ink/35">{t("contact.direct")}</p>

            <div className="mt-5 divide-y divide-ink/[0.07] border-y border-ink/[0.07]">
              {channels.map(({ href, icon: Icon, label, value, external }) => (
                <a
                  key={label}
                  href={href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex items-center gap-4 py-5 transition-colors"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-shell text-djerba transition-colors duration-300 group-hover:bg-djerba group-hover:text-cream">
                    <Icon size={17} />
                  </span>
                  <span>
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40">
                      {label}
                    </span>
                    <span className="mt-0.5 block text-[14.5px] text-ink/80 transition-colors group-hover:text-djerba">
                      {value}
                    </span>
                  </span>
                </a>
              ))}
            </div>

            <div className="mt-8 rounded-lg bg-shell p-6">
              <p className="font-serif text-[19px] leading-snug text-ink">{t("contact.chatTitle")}</p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink/55">{t("contact.chatDesc")}</p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
