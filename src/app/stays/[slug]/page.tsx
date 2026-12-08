import { notFound } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ImageGallery from "@/components/ImageGallery";
import VideoModal from "@/components/VideoModal";
import Amenities from "@/components/Amenities";
import InquiryForm from "@/components/InquiryForm";
import { getPropertyBySlug } from "@/lib/properties";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { getTranslator } from "@/lib/i18n-server";
import { formatDate } from "@/lib/i18n";
import { MessageCircle, Users, BedDouble, Bath, MapPin, ArrowLeft, CalendarClock } from "lucide-react";

interface PropertyPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PropertyPageProps) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) return {};

  return {
    title: property.name,
    description: property.shortDescription,
    openGraph: {
      title: property.name,
      description: property.shortDescription,
      images: [property.media.coverImage],
    },
  };
}

export default async function PropertyPage({ params }: PropertyPageProps) {
  const { slug } = await params;
  const [{ t, lang }, property] = await Promise.all([getTranslator(), getPropertyBySlug(slug)]);

  if (!property) {
    notFound();
  }

  const hasVideo = property.media.videos.length > 0;
  const whatsappLink = buildWhatsAppLink({ propertyName: property.name });
  const isRented = property.rented === true;
  const availableFrom = property.availableFrom ? formatDate(lang, property.availableFrom) : "";

  return (
    <>
      <Header />
      <main className="pb-24 pt-[96px] md:pt-[116px]">
        <section className="container-page">
          <Link
            href="/stays"
            className="group inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40 transition-colors hover:text-djerba"
          >
            <ArrowLeft size={12} className="transition-transform duration-300 group-hover:-translate-x-0.5" />
            {t("detail.back")}
          </Link>

          <div className="mt-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-djerba/70">
                <MapPin size={12} />
                {property.location}
              </p>
              <h1 className="mt-2 max-w-2xl text-display-sm text-ink">{property.name}</h1>
              {isRented && (
                <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-sand px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-djerba">
                  <CalendarClock size={13} />
                  {availableFrom
                    ? t("detail.rentedUntil", { date: availableFrom })
                    : t("detail.rented")}
                </p>
              )}
            </div>

            <div className="flex items-center gap-5 text-[12px] text-ink/55">
              <span className="inline-flex items-center gap-1.5">
                <Users size={14} className="text-djerba/50" />
                {property.guests} {t("unit.guest")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BedDouble size={14} className="text-djerba/50" />
                {property.bedrooms} {t("unit.bed")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Bath size={14} className="text-djerba/50" />
                {property.bathrooms} {t("unit.bath")}
              </span>
            </div>
          </div>

          {isRented && (
            <div className="mt-6 flex items-start gap-3 rounded-lg border border-djerba/15 bg-shell px-4 py-3.5 text-[13.5px] leading-relaxed text-ink/70">
              <CalendarClock size={17} className="mt-0.5 shrink-0 text-djerba" />
              <p>
                {availableFrom
                  ? t("detail.rentedNotice", { date: availableFrom })
                  : t("detail.rented")}
              </p>
            </div>
          )}

          <div className="mt-7">
            <ImageGallery
              images={[property.media.coverImage, ...property.media.images]}
              propertyName={property.name}
            />
          </div>

          {hasVideo && (
            <div className="mt-6 max-w-md">
              <VideoModal videoUrl={property.media.videos[0]} posterUrl={property.media.coverImage} />
            </div>
          )}
        </section>

        <section className="container-page mt-12 grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="space-y-12 lg:col-span-7 xl:col-span-8">
            <div>
              <p className="eyebrow text-ink/40">{t("detail.kicker")}</p>
              <h2 className="mt-3 font-serif text-[28px] leading-tight text-ink">{t("detail.aboutTitle")}</h2>
              <p className="mt-5 max-w-2xl whitespace-pre-line text-[15px] leading-[1.8] text-ink/75">
                {property.description}
              </p>
            </div>

            <div className="border-t border-ink/10 pt-10">
              <Amenities amenities={property.amenities} />
            </div>

            <div className="border-t border-ink/10 pt-10">
              <p className="eyebrow text-ink/40">{t("detail.whereKicker")}</p>
              <h2 className="mt-3 font-serif text-[28px] leading-tight text-ink">{property.location}</h2>
              <p className="mt-4 max-w-xl text-[14.5px] leading-relaxed text-ink/60">
                {property.shortDescription}
              </p>
            </div>
          </div>

          <aside className="lg:col-span-5 xl:col-span-4">
            <div className="space-y-5 lg:sticky lg:top-28">
              <div className="rounded-lg border border-ink/[0.08] bg-white p-6 shadow-card">
                <div className="flex items-baseline gap-2">
                  <p className="font-serif text-[32px] leading-none text-ink">{property.price}</p>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/45">
                    {t("detail.perNight")}
                  </p>
                </div>

                {isRented && (
                  <p className="mt-4 flex items-start gap-2 rounded-md bg-sand px-3 py-2.5 text-[12px] leading-relaxed text-djerba">
                    <CalendarClock size={14} className="mt-0.5 shrink-0" />
                    {availableFrom
                      ? t("detail.rentedUntil", { date: availableFrom })
                      : t("detail.rented")}
                  </p>
                )}

                <dl className="mt-5 space-y-2.5 border-t border-ink/[0.07] pt-5 text-[13px] text-ink/65">
                  <div className="flex items-center justify-between">
                    <dt className="inline-flex items-center gap-2">
                      <Users size={14} className="text-djerba/50" /> {t("unit.guests")}
                    </dt>
                    <dd className="text-ink/80">{property.guests}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="inline-flex items-center gap-2">
                      <BedDouble size={14} className="text-djerba/50" /> {t("unit.bedrooms")}
                    </dt>
                    <dd className="text-ink/80">{property.bedrooms}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="inline-flex items-center gap-2">
                      <Bath size={14} className="text-djerba/50" /> {t("unit.bathrooms")}
                    </dt>
                    <dd className="text-ink/80">{property.bathrooms}</dd>
                  </div>
                </dl>

                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 flex items-center justify-center gap-2 rounded-md border border-djerba/25 px-5 py-3 text-[12px] font-semibold text-djerba transition-colors duration-300 hover:bg-djerba/[0.05]"
                >
                  <MessageCircle size={15} />
                  {t("detail.whatsapp")}
                </a>
              </div>

              <div className="rounded-lg border border-ink/[0.08] bg-shell p-6">
                <InquiryForm
                  propertyId={property.id}
                  propertyName={property.name}
                  maxGuests={property.guests}
                  earliestCheckIn={isRented ? property.availableFrom : undefined}
                />
              </div>
            </div>
          </aside>
        </section>
      </main>
      <Footer />
    </>
  );
}
