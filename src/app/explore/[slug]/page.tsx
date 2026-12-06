import { notFound } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Image from "next/image";
import Reveal from "@/components/Reveal";
import { getCategoryBySlug } from "@/lib/explore";
import { getTranslator } from "@/lib/i18n-server";
import { ArrowLeft } from "lucide-react";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return {};

  return {
    title: category.title,
    description: category.summary,
  };
}

export default async function ExploreCategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const [{ t }, category] = await Promise.all([getTranslator(), getCategoryBySlug(slug)]);

  if (!category) {
    notFound();
  }

  return (
    <>
      <Header />
      <main className="pb-24 pt-[96px] md:pt-[112px]">
        <section className="container-page max-w-3xl">
          <Link
            href="/explore"
            className="group inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40 transition-colors hover:text-djerba"
          >
            <ArrowLeft size={12} className="transition-transform duration-300 group-hover:-translate-x-0.5" />
            {t("explore.title")}
          </Link>

          <p className="hand-annotation mt-6 text-[20px]">{t("explore.script")}</p>
          <h1 className="mt-2 text-display-md text-ink">{category.title}</h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink/60">{category.summary}</p>
        </section>

        <section className="container-page mt-10">
          <div className="relative aspect-[16/9] w-full max-w-4xl overflow-hidden rounded-lg bg-sand">
            <Image
              src={category.coverImage}
              alt={category.title}
              fill
              sizes="(min-width: 1024px) 896px, 100vw"
              className="object-cover"
              priority
            />
          </div>
        </section>

        <section className="container-page mt-10 max-w-3xl md:mt-14">
          <div className="border-t border-ink/10 pt-8">
            <p className="whitespace-pre-line text-[15.5px] leading-[1.85] text-ink/75">{category.content}</p>
          </div>
        </section>

        {category.gallery.length > 0 && (
          <section className="container-page mt-14">
            <p className="eyebrow text-ink/35">{t("explore.gallery")}</p>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {category.gallery.map((src, index) => (
                <Reveal key={src} delay={(index % 3) * 70}>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-sand">
                    <Image
                      src={src}
                      alt={category.title}
                      fill
                      sizes="(min-width: 640px) 33vw, 50vw"
                      className="object-cover transition-transform duration-[900ms] ease-smooth hover:scale-[1.04]"
                    />
                  </div>
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
