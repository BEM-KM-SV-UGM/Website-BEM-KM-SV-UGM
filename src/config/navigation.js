// Daftar menu navigasi utama website sesuai IA_Website_BEM.md
export const navigation = [
  {
    label: "Beranda",
    href: "/",
  },
  {
    label: "Kesekretariatan",
    href: "/kesekretariatan",
  },
  {
    label: "VokasiPedia",
    href: "/vokasipedia",
  },
  {
    label: "Uni-Vokasi",
    href: "/uni-vokasi/keluarga-mahasiswa",
    children: [
      {
        label: "Keluarga Mahasiswa",
        href: "/uni-vokasi/keluarga-mahasiswa",
      },
      {
        label: "BSO",
        href: "/uni-vokasi/bso",
      },
    ],
  },
  {
    label: "Aduan Vokasi",
    href: "/aduan-vokasi",
  },
  {
    label: "Galeri",
    href: "/galeri",
  },
];
