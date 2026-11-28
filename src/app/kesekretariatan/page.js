import CabinetHero from "@/features/kesekretariatan/components/CabinetHero";
import CabinetProfile from "@/features/kesekretariatan/components/CabinetProfile";
import VisionMission from "@/features/kesekretariatan/components/VisionMission";
import CabinetLpj from "@/features/kesekretariatan/components/CabinetLpj";
import { getCabinets } from "@/features/kesekretariatan/services/cabinet.service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Kesekretariatan | BEM KM SV UGM",
  description: "Profil kabinet, visi misi, dan laporan pertanggungjawaban BEM KM SV UGM.",
};

export default async function KesekretariatanPage({ searchParams }) {
  const resolvedParams = await searchParams;
  const cabinets = await getCabinets();

  const selectedSlug = resolvedParams?.kabinet;
  const cabinet =
    (selectedSlug && cabinets.find((c) => c.slug === selectedSlug)) ||
    cabinets.find((c) => c.active) ||
    cabinets[0] ||
    null;

  if (!cabinet) {
    return (
      <div className="container" style={{ paddingBlock: "var(--spacing-10)", textAlign: "center" }}>
        <p style={{ color: "var(--neutral-800)" }}>Belum ada data kabinet yang dipublikasikan.</p>
      </div>
    );
  }

  return (
    <>
      <CabinetHero cabinet={cabinet} image={cabinet.heroImage} videoUrl={cabinet.videoUrl} />
      <CabinetProfile cabinet={cabinet} cabinets={cabinets} />
      <VisionMission vision={cabinet.vision} missions={cabinet.missions} />
      <CabinetLpj lpj={cabinet.lpj} cabinetName={cabinet.name} />
    </>
  );
}
