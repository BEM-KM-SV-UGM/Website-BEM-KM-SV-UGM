import Hero from "./Hero";
import About from "./About";
import FeaturedInformation from "./FeaturedInformation";
import FaqSection from "./FaqSection";
import FeaturedGallery from "./FeaturedGallery";
import RevealOnScroll from "./RevealOnScroll";
import { getLatestFaqs } from "@/features/faq/services/faq.service";

// Component utama homepage. Page di src/app/page.js hanya memanggil component ini.

export default async function HomePage() {
  const latestFaqs = await getLatestFaqs(6);

  return (
    <RevealOnScroll>
      <Hero />
      <About />
      <FeaturedInformation />
      <FaqSection items={latestFaqs} />
      {/* <FeaturedGallery /> */}
    </RevealOnScroll>
  );
}
