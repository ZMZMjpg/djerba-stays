import { ShieldCheck, KeyRound, MessageCircleHeart } from "lucide-react";
import Reveal from "./Reveal";
import { getTranslator } from "@/lib/i18n-server";

export default async function WhyDjerbaStays({
  script,
  title,
  subtitle,
}: {
  script?: string;
  title?: string;
  subtitle?: string;
} = {}) {
  const { t } = await getTranslator();

  const heading = title && title.trim() ? title : t("why.title");
  const note = script && script.trim() ? script : t("why.script");
  const intro = subtitle && subtitle.trim() ? subtitle : t("why.sub");

  const reasons = [
    { icon: ShieldCheck, title: t("why.item1.title"), description: t("why.item1.desc") },
    { icon: KeyRound, title: t("why.item2.title"), description: t("why.item2.desc") },
    { icon: MessageCircleHeart, title: t("why.item3.title"), description: t("why.item3.desc") },
  ];

  return (
    <section className="bg-shell py-20 md:py-28">
      <div className="container-page grid gap-12 md:grid-cols-12 md:gap-16">
        <Reveal className="md:col-span-5">
          <div className="md:sticky md:top-32">
            <p className="hand-annotation">{note}</p>
            <h2 className="mt-3 max-w-sm text-display-sm text-ink">{heading}</h2>
            <p className="mt-6 max-w-xs text-[15px] leading-relaxed text-ink/60">{intro}</p>
          </div>
        </Reveal>

        <div className="md:col-span-7">
          {reasons.map(({ icon: Icon, title: reasonTitle, description }, index) => (
            <Reveal key={reasonTitle} delay={index * 90}>
              <div
                className={"flex gap-5 py-7 sm:gap-8 " + (index === 0 ? "pt-0" : "border-t border-ink/10")}
              >
                <span className="mt-1 font-serif text-[13px] text-djerba/60">0{index + 1}</span>
                <div>
                  <div className="flex items-center gap-2.5">
                    <Icon size={18} className="text-djerba" />
                    <h3 className="font-serif text-[21px] text-ink">{reasonTitle}</h3>
                  </div>
                  <p className="mt-2.5 max-w-md text-[14.5px] leading-relaxed text-ink/60">{description}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
