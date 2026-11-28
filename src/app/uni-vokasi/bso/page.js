import OrgCategoryPage from "@/features/uni-vokasi/components/OrgCategoryPage";
import {
  badanSemiOtonom,
  uniVokasiPages,
} from "@/features/uni-vokasi/data/organizations";

export const metadata = {
  title: "BSO (Badan Semi Otonom) | Uni-Vokasi BEM KM SV UGM",
  description: uniVokasiPages.bso.description,
};

export default function BsoPage() {
  const { chip, title, description } = uniVokasiPages.bso;

  return (
    <OrgCategoryPage
      chip={chip}
      title={title}
      description={description}
      organizations={badanSemiOtonom}
    />
  );
}
