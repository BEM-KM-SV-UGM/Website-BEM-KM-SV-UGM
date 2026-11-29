import FaqPageClient from "@/features/faq/components/FaqPageClient";
import { getPublishedFaqs } from "@/features/faq/services/faq.service";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "FAQ",
  description:
    "Pertanyaan yang sering diajukan seputar BEM KM Sekolah Vokasi UGM, pendaftaran, advokasi, dan layanan mahasiswa.",
};

export default async function FaqPage() {
  const [faqs, siteSettings] = await Promise.all([
    getPublishedFaqs(),
    getSiteSettings(),
  ]);
  return <FaqPageClient faqs={faqs} siteSettings={siteSettings} />;
}
