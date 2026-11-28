import { notFound } from "next/navigation";
import CabinetDetail from "@/features/kesekretariatan/components/CabinetDetail";
import { getCabinetBySlug } from "@/features/kesekretariatan/services/cabinet.service";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const cabinet = await getCabinetBySlug(slug);

  if (!cabinet) {
    return { title: "Kabinet Tidak Ditemukan | BEM KM SV UGM" };
  }

  return {
    title: `${cabinet.name} (${cabinet.year}) | BEM KM SV UGM`,
    description: cabinet.description,
  };
}

export default async function CabinetDetailPage({ params }) {
  const { slug } = await params;
  const cabinet = await getCabinetBySlug(slug);

  if (!cabinet) {
    notFound();
  }

  return <CabinetDetail cabinet={cabinet} />;
}
