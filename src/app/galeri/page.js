import GalleryClient from "@/features/galeri/components/GalleryClient";
import { getGallery } from "@/features/galeri/services/gallery.service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Galeri | BEM KM SV UGM",
  description: "Dokumentasi foto kegiatan dan acara BEM KM SV UGM.",
};

export default async function GaleriPage() {
  const { items, categories } = await getGallery();
  return <GalleryClient items={items} categories={categories} />;
}
