import AduanVokasiClient from "@/features/aduan-vokasi/components/AduanVokasiClient";
import { getAduanLinks } from "@/features/aduan-vokasi/services/aduan.service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Aduan Vokasi | BEM KM SV UGM",
  description:
    "Akses layanan aspirasi mahasiswa, survei kepuasan, dan pengaduan advokasi Sekolah Vokasi UGM.",
};

export default async function AduanVokasiPage() {
  const links = await getAduanLinks();
  return <AduanVokasiClient links={links} />;
}
