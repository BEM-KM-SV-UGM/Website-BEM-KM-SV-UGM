import FaqPageClient from "@/features/faq/components/FaqPageClient";
import { getPublishedFaqs } from "@/features/faq/services/faq.service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "FAQ | BEM KM SV UGM",
  description:
    "Pertanyaan yang sering diajukan seputar BEM KM Sekolah Vokasi UGM, pendaftaran, advokasi, dan layanan mahasiswa.",
};

export default async function FaqPage() {
  const faqs = await getPublishedFaqs();
  return <FaqPageClient faqs={faqs} />;
}
