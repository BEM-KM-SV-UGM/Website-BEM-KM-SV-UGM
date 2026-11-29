import { notFound } from "next/navigation";
import CabinetDetail from "@/features/kesekretariatan/components/CabinetDetail";
import { getCabinetBySlug } from "@/features/kesekretariatan/services/cabinet.service";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const cabinet = await getCabinetBySlug(slug);

  if (!cabinet) {
    return { title: "Kabinet Tidak Ditemukan" };
  }

  return {
    title: `${cabinet.name} (${cabinet.year})`,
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
