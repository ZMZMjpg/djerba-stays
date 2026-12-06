import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Image from "next/image";
import Reveal from "@/components/Reveal";
import { getSiteImagesForPage } from "@/lib/site-images.server";
import { imageUrl } from "@/lib/site-images";
import { getTranslator } from "@/lib/i18n-server";

export const metadata = {
  title: "About",
  description: "Djerba Stays is a local team curating premium villas and stays across Djerba, Tunisia.",
};

export default async function AboutPage() {
  const [{ t }, images] = await Promise.all([getTranslator(), getSiteImagesForPage()]);
  const photo = imageUrl(images, "about");

  return (
    <>
      <Header />
      <main className="pb-24 pt-[96px] md:pt-[112px]">
        <section className="container-page">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p className="hand-annotation">{t("about.script")}</p>
              <h1 className="mt-2 max-w-lg text-display-md text-ink">{t("about.title")}</h1>

              <div className="mt-9 max-w-xl space-y-6 border-t border-ink/10 pt-8 text-[15.5px] leading-[1.85] text-ink/75">
                <p>{t("about.p1")}</p>
                <p>{t("about.p2")}</p>
                <p>{t("about.p3")}</p>
              </div>
            </div>

            <Reveal className="lg:col-span-5">
              <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-sand">
                {photo ? (
                  <Image
                    src={photo}
                    alt="Whitewashed rooftops and the sea in Djerba"
                    fill
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="tile-placeholder absolute inset-0" />
                )}
              </div>
              <p className="mt-4 font-serif text-[14px] italic text-ink/45">{t("about.caption")}</p>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
