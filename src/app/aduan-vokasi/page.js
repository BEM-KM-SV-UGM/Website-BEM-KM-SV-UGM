import AduanVokasiClient from "@/features/aduan-vokasi/components/AduanVokasiClient";
import { getAduanLinks } from "@/features/aduan-vokasi/services/aduan.service";

export const revalidate = 60;

export const metadata = {
  title: "Aduan Vokasi",
  description:
    "Akses layanan aspirasi mahasiswa, survei kepuasan, dan pengaduan advokasi Sekolah Vokasi UGM.",
};

export default async function AduanVokasiPage() {
  const links = await getAduanLinks();
  return <AduanVokasiClient links={links} />;
}
