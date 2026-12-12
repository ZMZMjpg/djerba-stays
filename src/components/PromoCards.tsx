import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import type { HomepagePromoCard, StayCategory } from "@/lib/types";
import { promoCardHref } from "@/lib/categories";
import Reveal from "./Reveal";

export default function PromoCards({
  cards,
  categories,
}: {
  cards: HomepagePromoCard[];
  categories: StayCategory[];
}) {
  return (
    <section className="container-page py-16 md:py-24">
      <div className="grid gap-10 sm:grid-cols-3 sm:gap-8">
        {cards.map((card, index) => (
          <Reveal key={card.title + "-" + index} delay={index * 90}>
            <Link href={promoCardHref(card, categories)} className="group flex h-full flex-col">
              <div className="relative aspect-[3/2] overflow-hidden rounded-lg bg-sand">
                <Image
                  src={card.image}
                  alt={card.title}
                  fill
                  sizes="(min-width: 640px) 33vw, 100vw"
                  className="object-cover transition-transform duration-[900ms] ease-smooth group-hover:scale-[1.05]"
                />
              </div>

              <div className="flex flex-1 flex-col pt-5">
                <h3 className="font-serif text-[21px] leading-snug text-ink transition-colors duration-300 group-hover:text-djerba">
                  {card.title}
                </h3>
                <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-ink/60">{card.description}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-djerba">
                  {card.linkText}
                  <ArrowRight
                    size={13}
                    className="transition-transform duration-300 ease-smooth group-hover:translate-x-1"
                  />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
