import Hero from "./Hero";
import About from "./About";
import FeaturedInformation from "./FeaturedInformation";
import FaqSection from "./FaqSection";
import FeaturedGallery from "./FeaturedGallery";

// Component utama homepage. Page di src/app/page.js hanya memanggil component ini.

export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <FeaturedInformation />
      <FaqSection />
      {/* <FeaturedGallery /> */}
    </>
  );
}
