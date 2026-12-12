import { Fragment } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Categories from "@/components/Categories";
import WhyDjerbaStays from "@/components/WhyDjerbaStays";
import HeroSearchBar from "@/components/HeroSearchBar";
import PromoCards from "@/components/PromoCards";
import PhotoBanner from "@/components/PhotoBanner";
import Reveal from "@/components/Reveal";
import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { getHomepageSettingsForPage } from "@/lib/homepage-settings.server";
import { getPublicCategories } from "@/lib/categories";
import { getSiteImagesForPage } from "@/lib/site-images.server";
import { imageUrl } from "@/lib/site-images";
import { getTranslator } from "@/lib/i18n-server";
import type { HomepageSectionKey } from "@/lib/types";

export default async function HomePage() {
  const [{ t }, settings, images, categories] = await Promise.all([
    getTranslator(),
    getHomepageSettingsForPage(),
    getSiteImagesForPage(),
    getPublicCategories(),
  ]);

  const heroImage = imageUrl(images, "hero");
  const closingImage = imageUrl(images, "closing");
  const { sections, content } = settings;

  /** Admin copy wins when written, otherwise the translated default. */
  const copy = (value: string, key: string) => (value && value.trim() ? value : t(key));

  /** Every block below the hero, keyed so the admin's order decides the layout. */
  const sectionBlocks: Record<HomepageSectionKey, React.ReactNode> = {
    promoCards: sections.promoCards ? (
      <PromoCards cards={settings.promoCards} categories={categories} />
    ) : null,
    categories: sections.categories ? (
      <Categories
        categories={categories}
        images={images}
        shape={settings.categoriesShape}
        script={copy(content.categoriesScript, "home.categories.script")}
        title={copy(content.categoriesTitle, "home.categories.title")}
      />
    ) : null,
    photoBanner: sections.photoBanner ? (
      <PhotoBanner
        images={settings.bannerImages}
        headline={settings.bannerHeadline}
        subtext={settings.bannerSubtext}
      />
    ) : null,
    whyUs: sections.whyUs ? (
      <WhyDjerbaStays
        script={copy(content.whyScript, "why.script")}
        title={copy(content.whyTitle, "why.title")}
        subtitle={copy(content.whySubtitle, "why.sub")}
      />
    ) : null,
    closing: sections.closing ? (
      <section className="relative overflow-hidden bg-djerba-dark">
        {closingImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={closingImage}
            alt="Evening on the Djerba coast"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="tile-placeholder absolute inset-0" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-djerba-dark/90 via-djerba/80 to-djerba-dark/90" />

        <div className="container-page relative py-24 text-center text-cream md:py-32">
          <Reveal>
            <p className="hand-annotation text-sea">{copy(content.closingScript, "home.closing.script")}</p>
            <h2 className="mx-auto mt-4 max-w-2xl text-display-md text-cream">
              {copy(content.closingTitle, "home.closing.title")}
            </h2>
            <p className="mx-auto mt-5 max-w-md text-[14.5px] leading-relaxed text-cream/75">
              {copy(content.closingSubtitle, "home.closing.sub")}
            </p>
            <Link
              href="/stays"
              className="mt-9 inline-flex items-center gap-2 rounded-md bg-cream px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-djerba transition-colors duration-300 hover:bg-sand"
            >
              {copy(content.closingCta, "home.closing.cta")}
            </Link>
          </Reveal>
        </div>
      </section>
    ) : null,
  };

  return (
    <>
      <Header transparentAtTop />
      <main>
        {/* Hero */}
        {/* The first screen is all hero, so no white strip shows below it. */}
        <section
          className="relative flex min-h-screen items-center overflow-hidden bg-djerba"
          style={{ minHeight: "100svh" }}
        >
          {heroImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={heroImage}
              alt="Djerba coastline"
              className="absolute inset-0 h-full w-full object-cover animate-kenburns"
            />
          ) : (
            <div className="tile-placeholder absolute inset-0" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-ink/55 via-ink/25 to-ink/60" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/40 via-transparent to-transparent" />

          <div className="container-page relative z-10 flex flex-col pb-20 pt-32 md:pb-28 md:pt-36">
            <div className="flex items-center gap-3 text-cream/80">
              <span className="h-px w-10 bg-cream/40" />
              <span className="eyebrow">{copy(content.heroEyebrow, "home.eyebrow")}</span>
            </div>

            <h1 className="mt-6 max-w-[15ch] text-display-lg text-cream">
              {copy(content.heroTitle, "home.title")}
            </h1>

            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-cream/80">
              {copy(content.heroSubtitle, "home.subtitle")}
            </p>

            <div className="mt-9 w-full max-w-[560px]">
              <HeroSearchBar />
            </div>

            <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-cream/55">
              <span>33.8076° N · 10.8451° E</span>
              <span className="hidden h-3 w-px bg-cream/25 sm:block" />
              <span>{copy(content.heroNote, "home.curated")}</span>
            </div>
          </div>

          <div className="absolute bottom-8 right-6 z-10 hidden items-center gap-2 text-cream/60 md:right-8 md:flex">
            <span className="text-[9px] font-semibold uppercase tracking-[0.24em]">{t("home.scroll")}</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-cream/20">
              <ArrowDown size={13} className="animate-bounce" />
            </span>
          </div>
        </section>

        {settings.sectionOrder.map((key) => (
          <Fragment key={key}>{sectionBlocks[key]}</Fragment>
        ))}
      </main>
      <Footer />
    </>
  );
}
