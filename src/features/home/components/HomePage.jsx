import Hero from "./Hero";
import About from "./About";
import FeaturedInformation from "./FeaturedInformation";
import FaqSection from "./FaqSection";
import FeaturedGallery from "./FeaturedGallery";
import RevealOnScroll from "./RevealOnScroll";
import { getLatestFaqs } from "@/features/faq/services/faq.service";
import { getCabinets } from "@/features/kesekretariatan/services/cabinet.service";
import { getSiteSettings } from "@/lib/site-settings";

// Component utama homepage. Page di src/app/page.js hanya memanggil component ini.

export default async function HomePage() {
  const [latestFaqs, cabinets, siteSettings] = await Promise.all([
    getLatestFaqs(6),
    getCabinets(),
    getSiteSettings(),
  ]);
  const activeCabinet = cabinets.find((c) => c.active) || cabinets[0] || null;

  return (
    <RevealOnScroll>
      <Hero
        whatsappUrl={siteSettings.whatsappUrl}
        contactName={siteSettings.contactName}
        contactDivision={siteSettings.contactDivision}
      />
      <About activeCabinet={activeCabinet} />
      <FeaturedInformation />
      <FaqSection items={latestFaqs} />
      {/* <FeaturedGallery /> */}
    </RevealOnScroll>
  );
}
