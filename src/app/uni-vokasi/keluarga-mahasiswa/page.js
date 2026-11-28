import OrgCategoryPage from "@/features/uni-vokasi/components/OrgCategoryPage";
import {
  keluargaMahasiswa,
  uniVokasiPages,
} from "@/features/uni-vokasi/data/organizations";

export const metadata = {
  title: "Keluarga Mahasiswa | Uni-Vokasi BEM KM SV UGM",
  description: uniVokasiPages.keluargaMahasiswa.description,
};

export default function KeluargaMahasiswaPage() {
  const { chip, title, description } = uniVokasiPages.keluargaMahasiswa;

  return (
    <OrgCategoryPage
      chip={chip}
      title={title}
      description={description}
      organizations={keluargaMahasiswa}
    />
  );
}
