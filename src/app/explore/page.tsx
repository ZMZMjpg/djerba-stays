import Link from "next/link";
import Image from "next/image";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import { getPublishedCategories } from "@/lib/explore";
import { getTranslator } from "@/lib/i18n-server";
import { ArrowUpRight } from "lucide-react";

export const metadata = {
  title: "Explore Djerba",
  description: "Transportation, food, cafes, and local character across the island of Djerba, Tunisia.",
};

export default async function ExplorePage() {
  const [{ t }, categories] = await Promise.all([getTranslator(), getPublishedCategories()]);

  return (
    <>
      <Header />
      <main className="pb-24">
        <section className="border-b border-ink/[0.06] bg-shell pb-12 pt-[112px] md:pt-[132px]">
          <div className="container-page">
            <p className="hand-annotation">{t("explore.script")}</p>
            <h1 className="mt-2 max-w-2xl text-display-md text-ink">{t("explore.title")}</h1>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-ink/60">{t("explore.sub")}</p>
          </div>
        </section>

        <section className="container-page mt-12 md:mt-16">
          {categories.length === 0 ? (
            <div className="rounded-xl border border-dashed border-djerba/20 bg-shell px-6 py-20 text-center">
              <p className="font-serif text-xl text-ink/70">{t("explore.emptyTitle")}</p>
              <p className="mt-2 text-sm text-ink/45">{t("explore.emptySub")}</p>
            </div>
          ) : (
            <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category, index) => (
                <Reveal key={category.id} delay={(index % 3) * 80}>
                  <Link href={"/explore/" + category.slug} className="group flex h-full flex-col">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-sand">
                      <Image
                        src={category.coverImage}
                        alt={category.title}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition-transform duration-[900ms] ease-smooth group-hover:scale-[1.05]"
                      />
                      <span className="absolute right-3 top-3 flex h-9 w-9 translate-y-1 items-center justify-center rounded-full bg-cream/95 text-djerba opacity-0 transition-all duration-400 ease-smooth group-hover:translate-y-0 group-hover:opacity-100">
                        <ArrowUpRight size={15} />
                      </span>
                    </div>
                    <h2 className="mt-5 font-serif text-[21px] leading-snug text-ink transition-colors duration-300 group-hover:text-djerba">
                      {category.title}
                    </h2>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-ink/60">{category.summary}</p>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
