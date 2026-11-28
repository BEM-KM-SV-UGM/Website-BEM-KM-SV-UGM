// Konten dummy homepage. TODO: ganti sesuai kebutuhan dan hubungkan ke feature lain
// (informasi/galeri) ketika API tersedia.

export const homeContent = {
  hero: {
    title: "Katalisator Perubahan & Ruang Kolaborasi Mahasiswa Vokasi UGM",
    subtitle:
      "Mewadahi aspirasi, menggerakkan inovasi, dan menghadirkan dampak nyata bagi seluruh Keluarga Mahasiswa Sekolah Vokasi UGM.",
  },
  about: {
    title: "Kabinet & Kesekretariatan",
    ctaLabel: "Lihat Kabinet",
    ctaHref: "/kesekretariatan",
    image: "/images/Kesekretariatan/hero.jpg",
    imageAlt: "Foto bersama pengurus Kabinet BEM KM SV UGM",
    description:
      "Sebagai wujud transparansi dan akuntabilitas publik, BEM KM SV UGM membuka akses seluas-luasnya terhadap rekam jejak kepengurusan kabinet saat ini maupun kabinet terdahulu bagi seluruh mahasiswa. Melalui halaman Kabinet, kamu dapat mengakses:",
    highlights: [
      { id: "about", label: "Tentang Kabinet", icon: "home" },
      { id: "vision", label: "Visi & Misi Kabinet", icon: "key" },
      { id: "structure", label: "Struktur Kabinet", icon: "layers" },
      { id: "report", label: "Laporan Tengah & Akhir Tahun", icon: "document" },
    ],
  },
  featuredInformation: [
    {
      slug: "rekrutmen-staff-bem-2026",
      title: "Rekrutmen Staff BEM KM SV 2026",
      excerpt: "Pendaftaran staff BEM KM SV periode 2026 telah dibuka.",
    },
    {
      slug: "lomba-inovasi-vokasi",
      title: "Lomba Inovasi Vokasi 2026",
      excerpt: "Kompetisi inovasi untuk seluruh mahasiswa Sekolah Vokasi.",
    },
    {
      slug: "seminar-nasional-vokasi",
      title: "Seminar Nasional Vokasi",
      excerpt: "Seminar nasional dengan pembicara dari berbagai kalangan.",
    },
  ],
  faq: {
    title: "Ada yang Ingin Kamu Tanyakan?",
    subtitle:
      "Temukan jawaban cepat mengenai advokasi, organisasi, kegiatan kemahasiswaan, dan layanan BEM KM SV UGM.",
    ctaLabel: "Selengkapnya pada FAQ",
    ctaHref: "/faq",
    items: [
      {
        id: "faq-1",
        question: "Kapan BEM KM SV membuka pendaftaran?",
        answer:
          "Pendaftaran terbuka staf BEM KM SV UGM umumnya dibuka pada awal semester ganjil (sekitar Agustus–September). Informasi resmi akan diumumkan melalui VokasiPedia dan media sosial BEM KM SV UGM.",
      },
      {
        id: "faq-2",
        question: "Apa syarat untuk mendaftar di BEM KM SV?",
        answer:
          "Mahasiswa aktif Sekolah Vokasi UGM (minimal semester 1/3 sesuai ketentuan periode berjalan) yang memiliki komitmen berkontribusi, melengkapi berkas pendaftaran (CV & motivation letter), serta mengikuti rangkaian seleksi.",
      },
      {
        id: "faq-3",
        question: "Bagaimana proses seleksi anggota BEM KM SV?",
        answer:
          "Proses seleksi meliputi pendaftaran administrasi, wawancara dengan pengurus kementerian/biro terkait, serta pengumuman hasil seleksi secara resmi.",
      },
      {
        id: "faq-4",
        question: "Bagaimana cara menyampaikan aspirasi atau aduan?",
        answer:
          "Mahasiswa dapat menyampaikan aspirasi, keluhan akademik, maupun fasilitas kampus melalui halaman Layanan Aduan Vokasi yang tersedia di menu navigasi.",
      },
      {
        id: "faq-5",
        question: "Bagaimana cara mengajukan kerja sama atau media partner?",
        answer:
          "Pengajuan kerja sama, sponsorship, dan media partner dapat dilakukan melalui tombol Narahubung & Media Partner di bagian atas halaman atau menghubungi kontak resmi Biro Kewirausahaan dan Kemitraan.",
      },
      {
        id: "faq-6",
        question: "Dimana saya harus melihat laporan tengah tahun BEM?",
        answer:
          "Laporan Tengah Tahun (LPJ Tengah Tahun) dan Laporan Akhir Tahun dapat diakses secara terbuka melalui halaman Kabinet & Kesekretariatan.",
      },
    ],
  },
  featuredGallery: [
    {
      slug: "malam-keakraban-2026",
      title: "Malam Keakraban 2026",
    },
    {
      slug: "bakti-sosial-2026",
      title: "Bakti Sosial 2026",
    },
    {
      slug: "pelatihan-kader-2026",
      title: "Pelatihan Kader 2026",
    },
  ],
};
