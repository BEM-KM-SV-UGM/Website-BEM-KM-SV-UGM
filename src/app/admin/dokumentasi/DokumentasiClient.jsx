"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Book2Icon } from "@solar-icons/react/line-duotone/book-2";
import { ClockCircleIcon } from "@solar-icons/react/line-duotone/clock-circle";
import { PhoneCallingRoundedIcon } from "@solar-icons/react/line-duotone/phone-calling-rounded";
import { KeyMinimalisticIcon } from "@solar-icons/react/line-duotone/key-minimalistic";
import { PaletteRoundIcon } from "@solar-icons/react/line-duotone/palette-round";
import { GitBranchIcon } from "@solar-icons/react/line-duotone/git-branch";
import { Server2Icon } from "@solar-icons/react/line-duotone/server-2";
import { DatabaseIcon } from "@solar-icons/react/line-duotone/database";
import { ChecklistMinimalisticIcon } from "@solar-icons/react/line-duotone/checklist-minimalistic";
import { CpuBoltIcon } from "@solar-icons/react/line-duotone/cpu-bolt";
import { CopyIcon } from "@solar-icons/react/line-duotone/copy";
import { CheckCircleIcon } from "@solar-icons/react/line-duotone/check-circle";
import { DownloadMinimalisticIcon } from "@solar-icons/react/line-duotone/download-minimalistic";
import { DangerTriangleIcon } from "@solar-icons/react/line-duotone/danger-triangle";
import { ArrowRightUpIcon } from "@solar-icons/react/line-duotone/arrow-right-up";
import { CodeSquareIcon } from "@solar-icons/react/line-duotone/code-square";
import DatabaseErdWindow from "./DatabaseErdWindow";
import styles from "./dokumentasi.module.css";

// 1 September 2029 00:00:00 WIB (UTC+07:00)
const DOMAIN_EXPIRY_ISO = "2029-09-01T00:00:00+07:00";
const DOMAIN_EXPIRY_MS = new Date(DOMAIN_EXPIRY_ISO).getTime();

function computeCountdown(nowMs) {
  const diff = Math.max(0, DOMAIN_EXPIRY_MS - nowMs);
  const totalSeconds = Math.floor(diff / 1000);
  const totalDays = Math.floor(totalSeconds / 86400);
  const years = Math.floor(totalDays / 365);
  const days = totalDays % 365;
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return {
    expired: diff === 0,
    totalDays,
    years,
    days,
    hours,
    minutes,
    seconds,
  };
}

const TOC_ITEMS = [
  { id: "domain-timer", label: "Masa Aktif Domain", Icon: ClockCircleIcon },
  { id: "akun-layanan", label: "Akun & Layanan", Icon: KeyMinimalisticIcon },
  { id: "database-erd", label: "Database ERD", Icon: DatabaseIcon },
  { id: "design-system", label: "Design System", Icon: PaletteRoundIcon },
  { id: "git-workflow", label: "Git & Deploy", Icon: GitBranchIcon },
  { id: "arsitektur-teknis", label: "Tech Stack & Teknis", Icon: Server2Icon },
  { id: "panduan-admin", label: "Panduan Admin", Icon: ChecklistMinimalisticIcon },
  { id: "konteks-ai", label: "Konteks AI (.md)", Icon: CpuBoltIcon },
];

const MANAGED_SERVICES = [
  {
    name: "GitHub Repository",
    meta: "Source Code",
    desc: "Repositori utama kode sumber website BEM KM SV UGM (branch main, develop, dan feature/*).",
    url: "https://github.com/BEM-KM-SV-UGM/Website-BEM-KM-SV-UGM",
    linkLabel: "Buka Repository",
  },
  {
    name: "Vercel Hosting",
    meta: "Deployment & DNS",
    desc: "Hosting produksi otomatis untuk bemkmsvugm.com, preview deployment setiap PR, serta Environment Variables.",
    url: "https://vercel.com/dashboard",
    linkLabel: "Buka Vercel",
  },
  {
    name: "Supabase",
    meta: "Database & Auth",
    desc: "PostgreSQL database untuk seluruh konten, Row Level Security (RLS), serta autentikasi akun Admin & Editor.",
    url: "https://supabase.com/dashboard",
    linkLabel: "Buka Supabase",
  },
  {
    name: "Google Analytics",
    meta: "Analitik Trafik",
    desc: "Pemantauan jumlah pengunjung, halaman paling banyak dibaca (Vokasipedia), dan sumber trafik.",
    url: "https://analytics.google.com/",
    linkLabel: "Buka Analytics",
  },
  {
    name: "Google Search Console",
    meta: "SEO & Indeksasi",
    desc: "Pemantauan performa pencarian Google, sitemap.xml otomatis, dan status indeksasi URL bemkmsvugm.com.",
    url: "https://search.google.com/search-console",
    linkLabel: "Buka Search Console",
  },
  {
    name: "ImageKit CDN",
    meta: "Media Storage",
    desc: "Penyimpanan gambar (otomatis terkompresi WebP oleh Sharp) dan dokumen PDF laporan LPJ kabinet.",
    url: "https://imagekit.io/dashboard",
    linkLabel: "Buka ImageKit",
  },
];

const COLOR_GROUPS = [
  {
    title: "Primary — Biru BEM KM SV",
    items: [
      { token: "--primary-100", hex: "#cfe1fd" },
      { token: "--primary-200", hex: "#a1c1fb" },
      { token: "--primary-300", hex: "#709cf3" },
      { token: "--primary-400", hex: "#174dda" },
      { token: "--primary-500", hex: "#103bbb" },
      { token: "--primary-600", hex: "#0b2b9c" },
      { token: "--primary-700", hex: "#041468" },
    ],
  },
  {
    title: "Secondary — Kuning / Emas Vokasi",
    items: [
      { token: "--secondary-100", hex: "#fff3cf" },
      { token: "--secondary-200", hex: "#fee1a0" },
      { token: "--secondary-300", hex: "#f5c76b" },
      { token: "--secondary-400", hex: "#e7a943" },
      { token: "--secondary-500", hex: "#d68200" },
      { token: "--secondary-600", hex: "#9a4e00" },
      { token: "--secondary-700", hex: "#692900" },
    ],
  },
  {
    title: "Neutral & Status",
    items: [
      { token: "--neutral-100", hex: "#ffffff" },
      { token: "--neutral-300", hex: "#f6f8fd" },
      { token: "--neutral-500", hex: "#e9edf7" },
      { token: "--neutral-800", hex: "#7085ae" },
      { token: "--neutral-1000", hex: "#2b4774" },
      { token: "--green-200", hex: "#1fc16b" },
      { token: "--red-100", hex: "#fb3748" },
      { token: "--yellow-200", hex: "#dfb400" },
    ],
  },
];

const COMMIT_TYPES = [
  { type: "feat", desc: "Menambahkan fitur baru", example: "feat(admin): tambah halaman dokumentasi website" },
  { type: "fix", desc: "Memperbaiki bug atau kesalahan tampilan", example: "fix(vokasipedia): perbaiki posisi filter di mobile" },
  { type: "docs", desc: "Perubahan dokumentasi atau panduan", example: "docs: perbarui AI_CONTEXT.md dan panduan deploy" },
  { type: "style", desc: "Perubahan styling/CSS tanpa mengubah logika", example: "style(navbar): rapikan jarak padding menu" },
  { type: "refactor", desc: "Merapikan kode tanpa mengubah perilaku", example: "refactor(auth): sederhanakan helper requireAdmin" },
  { type: "chore", desc: "Update dependency, konfigurasi, atau maintenance", example: "chore: perbarui konfigurasi next.config.mjs" },
];

const TECH_STACK = [
  {
    title: "Next.js 15.5 (App Router) + React 19",
    meta: "Framework",
    desc: "Menggunakan Server Components, Server Actions (bodySizeLimit 12MB), dynamic sitemap.xml, dan JavaScript + JSX murni (tanpa TypeScript).",
  },
  {
    title: "Vanilla CSS + CSS Modules",
    meta: "Styling",
    desc: "Seluruh token warna, tipografi, spacing, radius, dan shadow terpusat di src/app/globals.css. Tanpa Tailwind CSS agar ringan dan konsisten.",
  },
  {
    title: "Solar Icons (@solar-icons/react)",
    meta: "Iconography",
    desc: "Standar ikon resmi website menggunakan varian line-duotone yang di-import per-file agar ukuran bundle tetap kecil.",
  },
  {
    title: "Supabase (PostgreSQL + Auth + RLS)",
    meta: "Backend & DB",
    desc: "Menyimpan data artikel, kabinet, galeri, aduan, FAQ, uni-vokasi, pengaturan kontak, serta mengelola sesi login dengan Row Level Security.",
  },
  {
    title: "ImageKit + Sharp",
    meta: "Media Pipeline",
    desc: "Setiap gambar yang diunggah otomatis divalidasi, di-resize sesuai preset folder, dihapus EXIF-nya, dan dikonversi ke WebP sebelum masuk ImageKit.",
  },
  {
    title: "Keamanan Berlapis (Defense in Depth)",
    meta: "Security",
    desc: "Middleware proteksi /admin/*, guard requireAdmin & requireActionRole, validasi URL anti-XSS, RLS PostgreSQL, serta HTTP Security Headers.",
  },
];

const ENV_VARS = [
  { name: "NEXT_PUBLIC_SITE_URL", scope: "Publik", desc: "URL utama website (https://bemkmsvugm.com di produksi, http://localhost:3000 di lokal)." },
  { name: "SUPERADMIN_EMAIL", scope: "Server Only", desc: "Email Super Admin utama (default: bemkm.sv@ugm.ac.id)." },
  { name: "NEXT_PUBLIC_SUPABASE_URL", scope: "Publik", desc: "URL project Supabase BEM KM SV UGM." },
  { name: "NEXT_PUBLIC_SUPABASE_ANON_KEY", scope: "Publik", desc: "Anon/Publishable Key Supabase (hanya bisa baca data publik sesuai RLS)." },
  { name: "SUPABASE_SERVICE_ROLE_KEY", scope: "Rahasia (Server)", desc: "Secret key untuk operasi admin (buat/hapus user Auth). Jangan pernah pakai prefix NEXT_PUBLIC_." },
  { name: "NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT", scope: "Publik", desc: "Endpoint CDN ImageKit (https://ik.imagekit.io/...)." },
  { name: "NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY", scope: "Publik", desc: "Public key autentikasi ImageKit." },
  { name: "IMAGEKIT_PRIVATE_KEY", scope: "Rahasia (Server)", desc: "Private key untuk upload & hapus file ImageKit dari server." },
];

const ADMIN_GUIDES = [
  {
    title: "1. Dashboard Admin",
    route: "/admin",
    points: [
      "Menampilkan ringkasan KPI: total artikel Vokasipedia, jumlah layanan Aduan Vokasi aktif, media galeri, dan item FAQ.",
      "Grafik batang 6 bulan terakhir membandingkan artikel Published vs Draft serta Top 5 Biro/Kementerian paling aktif.",
      "Kartu Google Search & Analitik menyediakan pintasan cepat ke Google Search Console, Google Analytics, dan Sitemap XML live.",
    ],
  },
  {
    title: "2. Vokasipedia (Artikel & Berita)",
    route: "/admin/vokasipedia",
    points: [
      "Tersedia untuk Super Admin, Admin, dan Editor (Editor hanya melihat & mengelola artikel buatannya sendiri).",
      "Gunakan Rich Article Editor untuk menulis isi artikel lengkap dengan subjudul, kutipan, daftar, dan tautan.",
      "Bisa memilih multi Biro/Kementerian, menandai Pihak Terlibat, mengunggah thumbnail (otomatis WebP), dan menambah foto dokumentasi.",
      "Gunakan status Draft untuk review internal sebelum mengaktifkan Published agar tampil di halaman publik.",
    ],
  },
  {
    title: "3. Galeri",
    route: "/admin/galeri",
    points: [
      "Khusus Admin & Super Admin untuk mengelola dokumentasi foto kegiatan BEM KM SV UGM.",
      "Tersedia 2 cara tambah foto: unggah gambar baru (maks. 5 MB, otomatis WebP) atau pilih langsung dari foto dokumentasi artikel Vokasipedia.",
      "Kelompokkan foto ke dalam kategori galeri agar pengunjung mudah memfilter di halaman publik /galeri.",
    ],
  },
  {
    title: "4. Kabinet & LPJ",
    route: "/admin/kabinet",
    points: [
      "Mengelola data kabinet per tahun kepengurusan (nama kabinet, tahun, logo, hero image, video YouTube, visi, misi, dan arahan).",
      "Tandai satu kabinet sebagai Kabinet Aktif agar menjadi profil utama di halaman Kesekretariatan.",
      "Unggah Laporan Pertanggungjawaban (LPJ Tengah Tahun & Akhir Tahun) berupa file PDF (maks. 10 MB) atau tautan Google Drive jika file lebih besar.",
    ],
  },
  {
    title: "5. Uni-Vokasi (KM & BSO)",
    route: "/admin/univokasi",
    points: [
      "Mengelola informasi organisasi di bawah Sekolah Vokasi UGM pada halaman /uni-vokasi/keluarga-mahasiswa dan /uni-vokasi/bso.",
      "Perubahan data tersimpan terstruktur di tabel univokasi_contents dan langsung tampil di situs publik setelah disimpan.",
    ],
  },
  {
    title: "6. Aduan Vokasi",
    route: "/admin/aduan",
    points: [
      "Bersifat modular: Admin dapat menambah, mengubah urutan, mengedit deskripsi/catatan, atau menyembunyikan layanan aduan.",
      "Isi tautan Google Form / formulir aktif (wajib diawali https://) pada masing-masing layanan agar tombol dapat diklik mahasiswa.",
    ],
  },
  {
    title: "7. FAQ & Kontak Medsos",
    route: "/admin/faq · /admin/kontak",
    points: [
      "Di /admin/faq: buat kategori FAQ, susun urutan pertanyaan, dan aktifkan status Published agar muncul di halaman publik.",
      "Di /admin/kontak: perbarui Narahubung Utama, Narahubung Media Partner (nama, biro, foto, WhatsApp), Email resmi, Instagram, YouTube, dan TikTok.",
    ],
  },
  {
    title: "8. Kelola Pengguna & Profil Saya",
    route: "/admin/pengguna · /admin/profil",
    points: [
      "Super Admin (bemkm.sv@ugm.ac.id) dapat membuat akun Admin & Editor baru, menentukan divisi Editor, mereset password sementara otomatis, atau menghapus akun.",
      "Admin dapat memantau daftar akun Editor aktif pada menu Daftar Editor.",
      "Setiap pengguna dapat mengganti username atau password pribadinya (minimal 10 karakter) di menu Profil Saya (/admin/profil).",
    ],
  },
];

const HANDOVER_CHECKLIST = [
  "Pastikan serah terima akun SSO BEM KM SV UGM (bemkm.sv@ugm.ac.id) untuk GitHub, Vercel, Supabase, Google Analytics, dan ImageKit.",
  "Cek masa berlaku domain bemkmsvugm.com (habis 1 September 2029) minimal 6 bulan sebelum jatuh tempo.",
  "Buat data Kabinet baru di /admin/kabinet dan alihkan status Kabinet Aktif untuk periode kepengurusan baru.",
  "Perbarui Narahubung Utama, Narahubung Media Partner, dan tautan media sosial di /admin/kontak.",
  "Perbarui tautan formulir layanan pada /admin/aduan dan nonaktifkan formulir kepengurusan lama.",
  "Audit akun di /admin/pengguna (hapus akun pengurus demisioner dan buat akun baru untuk pengurus aktif).",
];

function CodeSnippet({ label, code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback jika clipboard API diblokir browser
    }
  };

  return (
    <div className={styles.codeBlock}>
      <div className={styles.codeHeader}>
        <span className={styles.codeLabel}>{label}</span>
        <button type="button" onClick={handleCopy} className={styles.copyBtn}>
          {copied ? (
            <>
              <CheckCircleIcon size={15} aria-hidden="true" />
              <span>Tersalin</span>
            </>
          ) : (
            <>
              <CopyIcon size={15} aria-hidden="true" />
              <span>Salin</span>
            </>
          )}
        </button>
      </div>
      <pre className={styles.codePre}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

export default function DokumentasiClient({ aiContextMarkdown, initialNowMs }) {
  const [countdown, setCountdown] = useState(() => computeCountdown(initialNowMs));
  const [copiedToken, setCopiedToken] = useState("");
  const [aiCopied, setAiCopied] = useState(false);
  const [aiExpanded, setAiExpanded] = useState(false);

  useEffect(() => {
    const tick = () => setCountdown(computeCountdown(Date.now()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleCopyToken = async (token) => {
    try {
      await navigator.clipboard.writeText(`var(${token})`);
      setCopiedToken(token);
      setTimeout(() => setCopiedToken(""), 1600);
    } catch {
      // ignore
    }
  };

  const handleCopyAiContext = async () => {
    try {
      await navigator.clipboard.writeText(aiContextMarkdown);
      setAiCopied(true);
      setTimeout(() => setAiCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleDownloadAiContext = () => {
    const blob = new Blob([aiContextMarkdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "AI_CONTEXT.md";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className={styles.page}>
      {/* ── Page Header ── */}
      <header className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Dokumentasi Website</h1>
          <p className={styles.pageSub}>
            Referensi operasional dan teknis BEM KM SV UGM — hanya dapat diakses oleh Admin dan
            Super Admin.
          </p>
        </div>

        <div className={styles.headerActions}>
          <a href="#konteks-ai" className={styles.btnGhost}>
            <CpuBoltIcon size={16} aria-hidden="true" />
            <span>Buka Konteks AI</span>
          </a>
          <Link href="/admin" className={styles.btnPrimary}>
            <span>Kembali ke Dashboard</span>
          </Link>
        </div>
      </header>

      {/* ── Sticky Quick Navigation ── */}
      <nav className={styles.tocNav} aria-label="Navigasi bagian dokumentasi">
        {TOC_ITEMS.map(({ id, label, Icon }) => (
          <a key={id} href={`#${id}`} className={styles.tocPill}>
            <Icon size={16} aria-hidden="true" />
            <span>{label}</span>
          </a>
        ))}
      </nav>

      {/* ══════════════════════════════════════════════════════════
          1. PERINGATAN MASA AKTIF DOMAIN & NARAHUBUNG (FLAT WARNING)
         ══════════════════════════════════════════════════════════ */}
      <section
        id="domain-timer"
        className={`${styles.domainWarning} ${countdown.expired ? styles.domainWarningDanger : ""}`}
        aria-labelledby="domain-warning-title"
      >
        <div className={styles.domainWarningHead}>
          <div className={styles.domainHeadLeft}>
            <span className={styles.warningIconBox}>
              <DangerTriangleIcon size={20} aria-hidden="true" />
            </span>
            <div>
              <h2 id="domain-warning-title" className={styles.domainTitle}>
                {countdown.expired
                  ? "Peringatan Kritis: Masa Aktif Domain bemkmsvugm.com Telah Habis"
                  : "Peringatan Masa Aktif Domain — bemkmsvugm.com"}
              </h2>
              <p className={styles.domainSub}>
                Lakukan koordinasi perpanjangan domain minimal 3–6 bulan sebelum jatuh tempo melalui
                narahubung di bawah ini.
              </p>
            </div>
          </div>

          <span className={styles.domainDateTag}>
            <ClockCircleIcon size={15} aria-hidden="true" />
            <span>Habis: 1 September 2029</span>
          </span>
        </div>

        <div className={styles.domainWarningBody}>
          <div className={styles.countdownGrid} role="timer" aria-live="polite">
            <div className={styles.countdownBox}>
              <span className={styles.countdownVal}>{countdown.years}</span>
              <span className={styles.countdownUnit}>Tahun</span>
            </div>
            <div className={styles.countdownBox}>
              <span className={styles.countdownVal}>{countdown.days}</span>
              <span className={styles.countdownUnit}>Hari</span>
            </div>
            <div className={styles.countdownBox}>
              <span className={styles.countdownVal}>
                {String(countdown.hours).padStart(2, "0")}
              </span>
              <span className={styles.countdownUnit}>Jam</span>
            </div>
            <div className={styles.countdownBox}>
              <span className={styles.countdownVal}>
                {String(countdown.minutes).padStart(2, "0")}
              </span>
              <span className={styles.countdownUnit}>Menit</span>
            </div>
            <div className={styles.countdownBox}>
              <span className={styles.countdownVal}>
                {String(countdown.seconds).padStart(2, "0")}
              </span>
              <span className={styles.countdownUnit}>Detik</span>
            </div>
          </div>

          <div className={styles.contactGrid}>
            <div className={styles.contactCard}>
              <div className={styles.contactHead}>
                <div>
                  <h3 className={styles.contactName}>Rizwan</h3>
                  <p className={styles.contactMeta}>Ketua Biro Medinfo 2026</p>
                </div>
                <span className={styles.contactRoleLabel}>Narahubung Utama</span>
              </div>
              <div className={styles.contactLinks}>
                <a
                  href="https://wa.me/6283149850938"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.contactLinkBtn}
                >
                  <PhoneCallingRoundedIcon size={15} aria-hidden="true" />
                  <span>WA 0831-4985-0938</span>
                  <ArrowRightUpIcon size={14} aria-hidden="true" />
                </a>
                <a
                  href="https://instagram.com/riizwnn"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.contactLinkBtn}
                >
                  <span>Instagram @riizwnn</span>
                  <ArrowRightUpIcon size={14} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className={styles.contactCard}>
              <div className={styles.contactHead}>
                <div>
                  <h3 className={styles.contactName}>Khansa</h3>
                  <p className={styles.contactMeta}>Ketua BEM SV UGM 2026</p>
                </div>
                <span className={`${styles.contactRoleLabel} ${styles.contactRoleBackup}`}>
                  Narahubung Backup
                </span>
              </div>
              <div className={styles.contactLinks}>
                <a
                  href="https://wa.me/6281224341287"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.contactLinkBtn}
                >
                  <PhoneCallingRoundedIcon size={15} aria-hidden="true" />
                  <span>WA +62 812-2434-1287</span>
                  <ArrowRightUpIcon size={14} aria-hidden="true" />
                </a>
                <a
                  href="https://instagram.com/kansaekaa"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.contactLinkBtn}
                >
                  <span>Instagram @kansaekaa</span>
                  <ArrowRightUpIcon size={14} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          2. AKUN PENGELOLAAN LAYANAN
         ══════════════════════════════════════════════════════════ */}
      <section id="akun-layanan" className={styles.sectionCard}>
        <div className={styles.sectionHead}>
          <div className={styles.sectionTitleGroup}>
            <span className={styles.sectionIcon}>
              <KeyMinimalisticIcon size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 className={styles.sectionTitle}>Akun Pengelolaan Layanan Website</h2>
              <p className={styles.sectionSub}>
                GitHub, Vercel, Supabase, dan Google Analytics dikelola dengan akun resmi BEM SV
                UGM.
              </p>
            </div>
          </div>
        </div>

        <div className={styles.sectionBody}>
          <div className={`${styles.callout} ${styles.calloutWarn}`}>
            <DangerTriangleIcon size={18} className={styles.calloutIcon} aria-hidden="true" />
            <p>
              <strong>Akses Akun SSO BEM SV UGM:</strong> Pengelolaan <strong>GitHub</strong>,{" "}
              <strong>Vercel</strong>, <strong>Supabase</strong>, dan{" "}
              <strong>Google Analytics</strong> (serta Search Console &amp; ImageKit) menggunakan{" "}
              <strong>Akun BEM SV UGM</strong> (
              <code className={styles.inlineCode}>bemkm.sv@ugm.ac.id</code>). Tanyakan kredensial
              akun SSO BEM kepada <strong>Pengurus Inti Aktif</strong> atau hubungi{" "}
              <strong>Narahubung Domain</strong> (Rizwan / Khansa) saat serah terima kepengurusan.
            </p>
          </div>

          <div className={styles.grid3}>
            {MANAGED_SERVICES.map((svc) => (
              <div key={svc.name} className={styles.infoTile}>
                <div className={styles.infoTileHead}>
                  <h3 className={styles.infoTileTitle}>{svc.name}</h3>
                  <span className={styles.tileMeta}>{svc.meta}</span>
                </div>
                <p className={styles.infoTileDesc}>{svc.desc}</p>
                <a
                  href={svc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.tileLink}
                >
                  <span>{svc.linkLabel}</span>
                  <ArrowRightUpIcon size={14} aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          3. DATABASE ERD WINDOW (SUPABASE POSTGRESQL)
         ══════════════════════════════════════════════════════════ */}
      <section id="database-erd" className={styles.sectionCard}>
        <div className={styles.sectionHead}>
          <div className={styles.sectionTitleGroup}>
            <span className={styles.sectionIcon}>
              <DatabaseIcon size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 className={styles.sectionTitle}>Skema &amp; Alur Database (ERD)</h2>
              <p className={styles.sectionSub}>
                Klik atau geser tabel untuk melihat alur relasi Foreign Key, filter per modul, atau
                buka dalam jendela layar penuh.
              </p>
            </div>
          </div>
        </div>

        <div className={styles.sectionBody}>
          <DatabaseErdWindow />
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          4. DESIGN SYSTEM, DESIGN TOKENS & SOLAR ICONS
         ══════════════════════════════════════════════════════════ */}
      <section id="design-system" className={styles.sectionCard}>
        <div className={styles.sectionHead}>
          <div className={styles.sectionTitleGroup}>
            <span className={styles.sectionIcon}>
              <PaletteRoundIcon size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 className={styles.sectionTitle}>Design System, Design Tokens &amp; Solar Icons</h2>
              <p className={styles.sectionSub}>
                Sumber token: <code className={styles.inlineCode}>src/app/globals.css</code> — klik
                swatch warna untuk menyalin CSS variable.
              </p>
            </div>
          </div>
        </div>

        <div className={styles.sectionBody}>
          <div className={styles.callout}>
            <CodeSquareIcon size={18} className={styles.calloutIcon} aria-hidden="true" />
            <p>
              <strong>Standar Ikon — Solar Icons:</strong> Website ini menggunakan{" "}
              <strong>Solar Icons</strong> (
              <code className={styles.inlineCode}>@solar-icons/react</code>) varian{" "}
              <code className={styles.inlineCode}>line-duotone</code> untuk seluruh ikon UI publik
              maupun panel admin. Jangan memasang library ikon lain (Lucide, Heroicons, FontAwesome)
              dan selalu import per-ikon agar bundle tetap ringan.
            </p>
          </div>

          <CodeSnippet
            label="Import Solar Icons (line-duotone)"
            code={`import { DocumentTextIcon } from "@solar-icons/react/line-duotone/document-text";
import { ShieldCheckIcon } from "@solar-icons/react/line-duotone/shield-check";

export function ExampleBadge() {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--spacing-2)" }}>
      <ShieldCheckIcon size={18} aria-hidden="true" />
      <span>Terverifikasi</span>
    </span>
  );
}`}
          />

          {COLOR_GROUPS.map((group) => (
            <div key={group.title}>
              <h3 className={styles.swatchGroupTitle}>{group.title}</h3>
              <div className={styles.swatchGrid}>
                {group.items.map(({ token, hex }) => {
                  const isCopied = copiedToken === token;
                  return (
                    <button
                      key={token}
                      type="button"
                      onClick={() => handleCopyToken(token)}
                      className={styles.swatchBtn}
                      title={`Salin var(${token})`}
                    >
                      <div
                        className={styles.swatchColor}
                        style={{ backgroundColor: `var(${token})` }}
                      />
                      <span className={styles.swatchToken}>
                        {isCopied ? "Tersalin" : token}
                      </span>
                      <span className={styles.swatchHex}>{hex}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className={styles.grid2}>
            <div className={styles.infoTile}>
              <h3 className={styles.infoTileTitle}>Tipografi — Plus Jakarta Sans</h3>
              <p className={styles.infoTileDesc}>
                Dimuat via <code className={styles.inlineCode}>next/font/google</code> di{" "}
                <code className={styles.inlineCode}>src/app/layout.js</code> (variable{" "}
                <code className={styles.inlineCode}>--font-sans</code>).
              </p>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Token</th>
                      <th>Ukuran / Line-Height</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <code className={styles.inlineCode}>--text-h1</code> ..{" "}
                        <code className={styles.inlineCode}>--text-h4</code>
                      </td>
                      <td>68px, 56px, 46px, 38px (Bold)</td>
                    </tr>
                    <tr>
                      <td>
                        <code className={styles.inlineCode}>--text-h5</code> ..{" "}
                        <code className={styles.inlineCode}>--text-h7</code>
                      </td>
                      <td>32px, 26px, 22px (Bold)</td>
                    </tr>
                    <tr>
                      <td>
                        <code className={styles.inlineCode}>--text-b1</code> /{" "}
                        <code className={styles.inlineCode}>--text-b2</code>
                      </td>
                      <td>18px (Medium) / 16px (Regular)</td>
                    </tr>
                    <tr>
                      <td>
                        <code className={styles.inlineCode}>--text-b3</code> ..{" "}
                        <code className={styles.inlineCode}>--text-b5</code>
                      </td>
                      <td>14px, 12px, 10px</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className={styles.infoTile}>
              <h3 className={styles.infoTileTitle}>Spacing, Radius &amp; Shadow</h3>
              <p className={styles.infoTileDesc}>
                Dilarang memakai hex/ukuran mentah di CSS Module. Gunakan token sistem:
              </p>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Kategori</th>
                      <th>Token Tersedia</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Spacing</strong></td>
                      <td>
                        <code className={styles.inlineCode}>--spacing-0</code> (2px) s.d.{" "}
                        <code className={styles.inlineCode}>--spacing-10</code> (56px)
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Radius</strong></td>
                      <td>
                        <code className={styles.inlineCode}>--radius-1</code> (4px) s.d.{" "}
                        <code className={styles.inlineCode}>--radius-7</code> (32px),{" "}
                        <code className={styles.inlineCode}>--radius-full</code>
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Stroke</strong></td>
                      <td>
                        <code className={styles.inlineCode}>--stroke-0</code> (1px),{" "}
                        <code className={styles.inlineCode}>--stroke-1</code> (2px)
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Shadow</strong></td>
                      <td>
                        <code className={styles.inlineCode}>--shadow-e1</code>,{" "}
                        <code className={styles.inlineCode}>--shadow-e2</code>,{" "}
                        <code className={styles.inlineCode}>--shadow-e3</code>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          5. TUTORIAL CLONE & COMMIT KE GITHUB (GIT FLOW)
         ══════════════════════════════════════════════════════════ */}
      <section id="git-workflow" className={styles.sectionCard}>
        <div className={styles.sectionHead}>
          <div className={styles.sectionTitleGroup}>
            <span className={styles.sectionIcon}>
              <GitBranchIcon size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 className={styles.sectionTitle}>Tutorial Clone, Branch &amp; Commit ke GitHub</h2>
              <p className={styles.sectionSub}>
                Branch feature baru → Conventional Commit → review &amp; merge di{" "}
                <code className={styles.inlineCode}>develop</code> → aman → merge ke{" "}
                <code className={styles.inlineCode}>main</code>.
              </p>
            </div>
          </div>
        </div>

        <div className={styles.sectionBody}>
          <div className={`${styles.callout} ${styles.calloutDanger}`}>
            <DangerTriangleIcon size={18} className={styles.calloutIcon} aria-hidden="true" />
            <p>
              <strong>Aturan Git:</strong> Dilarang push langsung ke{" "}
              <code className={styles.inlineCode}>main</code> maupun{" "}
              <code className={styles.inlineCode}>develop</code>. Buat branch{" "}
              <code className={styles.inlineCode}>feature/...</code> atau{" "}
              <code className={styles.inlineCode}>fix/...</code>, review &amp; merge terlebih dahulu
              di <code className={styles.inlineCode}>develop</code>, dan baru merge ke{" "}
              <code className={styles.inlineCode}>main</code> setelah seluruh fitur terverifikasi
              aman.
            </p>
          </div>

          <div className={styles.branchFlow} aria-label="Alur branch Git">
            <span className={styles.branchNode}>1. develop (terbaru)</span>
            <span className={styles.branchArrow}>→</span>
            <span className={styles.branchNode}>2. feature/nama-fitur</span>
            <span className={styles.branchArrow}>→</span>
            <span className={styles.branchNode}>3. PR &amp; Review ke develop</span>
            <span className={styles.branchArrow}>→</span>
            <span className={`${styles.branchNode} ${styles.branchNodeMain}`}>
              4. Merge ke main (Deploy Vercel)
            </span>
          </div>

          <div className={styles.stepList}>
            <div className={styles.stepItem}>
              <span className={styles.stepNum}>1</span>
              <div className={styles.stepContent}>
                <h3 className={styles.stepTitle}>Clone Repository &amp; Setup Environment Lokal</h3>
                <p className={styles.stepDesc}>
                  Unduh repository, install dependency, lalu salin{" "}
                  <code className={styles.inlineCode}>.env.example</code> ke{" "}
                  <code className={styles.inlineCode}>.env.local</code> dan isi nilai Supabase serta
                  ImageKit.
                </p>
                <CodeSnippet
                  label="Terminal — Clone & Install"
                  code={`git clone https://github.com/BEM-KM-SV-UGM/Website-BEM-KM-SV-UGM.git
cd Website-BEM-KM-SV-UGM
npm install
cp .env.example .env.local
npm run dev`}
                />
              </div>
            </div>

            <div className={styles.stepItem}>
              <span className={styles.stepNum}>2</span>
              <div className={styles.stepContent}>
                <h3 className={styles.stepTitle}>
                  Update <code className={styles.inlineCode}>develop</code> &amp; Buat Branch Feature
                </h3>
                <p className={styles.stepDesc}>
                  Pastikan branch <code className={styles.inlineCode}>develop</code> lokal sudah
                  terbaru sebelum membuat branch fitur baru.
                </p>
                <CodeSnippet
                  label="Terminal — Buat Branch Baru"
                  code={`git checkout develop
git pull origin develop
git checkout -b feature/nama-fitur-kamu`}
                />
              </div>
            </div>

            <div className={styles.stepItem}>
              <span className={styles.stepNum}>3</span>
              <div className={styles.stepContent}>
                <h3 className={styles.stepTitle}>
                  Verifikasi Lokal &amp; Commit (Conventional Commits)
                </h3>
                <p className={styles.stepDesc}>
                  Jalankan <code className={styles.inlineCode}>npm run lint</code> dan{" "}
                  <code className={styles.inlineCode}>npm run build</code> sebelum commit. Gunakan
                  format <code className={styles.inlineCode}>type(scope): deskripsi singkat</code>.
                </p>
                <CodeSnippet
                  label="Terminal — Verifikasi, Commit & Push"
                  code={`npm run lint
npm run build
git add .
git commit -m "feat(admin): tambah halaman dokumentasi website"
git push -u origin feature/nama-fitur-kamu`}
                />

                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>Kegunaan</th>
                        <th>Contoh Commit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {COMMIT_TYPES.map((item) => (
                        <tr key={item.type}>
                          <td>
                            <code className={styles.inlineCode}>{item.type}</code>
                          </td>
                          <td>{item.desc}</td>
                          <td>
                            <code className={styles.inlineCode}>{item.example}</code>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className={styles.stepItem}>
              <span className={styles.stepNum}>4</span>
              <div className={styles.stepContent}>
                <h3 className={styles.stepTitle}>
                  Pull Request ke <code className={styles.inlineCode}>develop</code> → Review →
                  Merge ke <code className={styles.inlineCode}>main</code>
                </h3>
                <p className={styles.stepDesc}>
                  Buat Pull Request dari branch feature ke{" "}
                  <code className={styles.inlineCode}>develop</code> (template PR di{" "}
                  <code className={styles.inlineCode}>.github/PULL_REQUEST_TEMPLATE.md</code>{" "}
                  otomatis terisi). GitHub Actions CI (<code className={styles.inlineCode}>.github/workflows/ci.yml</code>)
                  otomatis mengecek tidak ada file TypeScript,{" "}
                  <code className={styles.inlineCode}>npm run lint</code>, dan{" "}
                  <code className={styles.inlineCode}>npm run build</code>. Setelah teruji aman di{" "}
                  <code className={styles.inlineCode}>develop</code>, buat PR ke{" "}
                  <code className={styles.inlineCode}>main</code> untuk rilis ke{" "}
                  <strong>bemkmsvugm.com</strong>.
                </p>
              </div>
            </div>

            <div className={styles.stepItem}>
              <span className={styles.stepNum}>5</span>
              <div className={styles.stepContent}>
                <h3 className={styles.stepTitle}>
                  Pengaturan Proteksi Branch di GitHub (<code className={styles.inlineCode}>develop</code> &amp;{" "}
                  <code className={styles.inlineCode}>main</code>)
                </h3>
                <p className={styles.stepDesc}>
                  Buka <strong>GitHub Repository → Settings → Branches → Add branch protection rule</strong>{" "}
                  untuk pola branch <code className={styles.inlineCode}>develop</code> dan{" "}
                  <code className={styles.inlineCode}>main</code>, lalu aktifkan opsi berikut:
                </p>
                <ul className={styles.guideList}>
                  <li>
                    <strong>Require a pull request before merging</strong> (wajib PR, minimal 1
                    approval review).
                  </li>
                  <li>
                    <strong>Require status checks to pass before merging</strong> — pilih{" "}
                    <code className={styles.inlineCode}>Lint, Cek Aturan &amp; Build</code>.
                  </li>
                  <li>
                    <strong>Do not allow bypassing</strong> &amp; nonaktifkan{" "}
                    <strong>Allow force pushes</strong> / <strong>Allow deletions</strong> agar
                    riwayat <code className={styles.inlineCode}>develop</code> dan{" "}
                    <code className={styles.inlineCode}>main</code> tetap aman.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          6. TECH STACK, KEAMANAN & HAL TEKNIS PENTING
         ══════════════════════════════════════════════════════════ */}
      <section id="arsitektur-teknis" className={styles.sectionCard}>
        <div className={styles.sectionHead}>
          <div className={styles.sectionTitleGroup}>
            <span className={styles.sectionIcon}>
              <Server2Icon size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 className={styles.sectionTitle}>Tech Stack, Keamanan &amp; Hal Teknis Penting</h2>
              <p className={styles.sectionSub}>
                Ringkasan arsitektur, hak akses role, environment variables, media pipeline, dan
                estafet kepengurusan.
              </p>
            </div>
          </div>
        </div>

        <div className={styles.sectionBody}>
          <div>
            <h3 className={styles.subHeading}>Ringkasan Tech Stack</h3>
            <div className={styles.grid3}>
              {TECH_STACK.map((item) => (
                <div key={item.title} className={styles.infoTile}>
                  <div className={styles.infoTileHead}>
                    <h4 className={styles.infoTileTitle}>{item.title}</h4>
                    <span className={styles.tileMeta}>{item.meta}</span>
                  </div>
                  <p className={styles.infoTileDesc}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className={styles.subHeading}>Sistem Role &amp; Hak Akses Panel Admin</h3>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Role</th>
                    <th>Cakupan Akses</th>
                    <th>Mekanisme Proteksi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <code className={styles.inlineCode}>super_admin</code>
                    </td>
                    <td>
                      Akses penuh seluruh panel admin, termasuk membuat/menghapus/mereset akun Admin
                      &amp; Editor di <code className={styles.inlineCode}>/admin/pengguna</code>.
                    </td>
                    <td>
                      Email cocok dengan <code className={styles.inlineCode}>SUPERADMIN_EMAIL</code>{" "}
                      (<code className={styles.inlineCode}>bemkm.sv@ugm.ac.id</code>).
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <code className={styles.inlineCode}>admin</code>
                    </td>
                    <td>
                      Akses penuh seluruh konten (Vokasipedia, Galeri, Kabinet, Uni-Vokasi, Aduan,
                      FAQ, Kontak, Dokumentasi) + lihat Daftar Editor.
                    </td>
                    <td>
                      Terdaftar di <code className={styles.inlineCode}>profiles</code> dengan{" "}
                      <code className={styles.inlineCode}>role = &apos;admin&apos;</code>.
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <code className={styles.inlineCode}>editor</code>
                    </td>
                    <td>
                      Hanya Dashboard ringkas, Vokasipedia (khusus artikel sendiri), dan Profil
                      Saya. Tidak bisa membuka Dokumentasi atau menu konten lain.
                    </td>
                    <td>
                      Diblokir berlapis di <code className={styles.inlineCode}>src/middleware.js</code>,{" "}
                      <code className={styles.inlineCode}>requireAdmin()</code>, dan RLS PostgreSQL.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className={styles.subHeading}>Environment Variables (.env.local &amp; Vercel)</h3>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Nama Variable</th>
                    <th>Scope</th>
                    <th>Fungsi</th>
                  </tr>
                </thead>
                <tbody>
                  {ENV_VARS.map((env) => (
                    <tr key={env.name}>
                      <td>
                        <code className={styles.inlineCode}>{env.name}</code>
                      </td>
                      <td>{env.scope}</td>
                      <td>{env.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className={styles.grid2}>
            <div className={styles.infoTile}>
              <h3 className={styles.infoTileTitle}>Pipeline Media (ImageKit + Sharp)</h3>
              <ul className={styles.guideList}>
                <li>
                  Gambar maks. <strong>5 MB</strong> (JPG, PNG, WebP, AVIF, GIF) otomatis dikonversi
                  ke <strong>WebP</strong> dan EXIF dibersihkan di{" "}
                  <code className={styles.inlineCode}>src/lib/uploadImage.js</code>.
                </li>
                <li>
                  Dokumen LPJ PDF maks. <strong>10 MB</strong> dengan validasi magic bytes{" "}
                  <code className={styles.inlineCode}>%PDF-</code> (folder{" "}
                  <code className={styles.inlineCode}>/bem-km-sv/reports/</code>).
                </li>
                <li>
                  Saat gambar/file diganti atau dihapus, sistem memanggil{" "}
                  <code className={styles.inlineCode}>deleteFromImageKit(fileId)</code> agar kuota
                  storage tetap hemat.
                </li>
                <li>
                  Cache gambar di Next.js diset 31 hari (
                  <code className={styles.inlineCode}>minimumCacheTTL: 2678400</code>).
                </li>
              </ul>
            </div>

            <div className={styles.infoTile}>
              <h3 className={styles.infoTileTitle}>SEO, Sitemap &amp; Security Headers</h3>
              <ul className={styles.guideList}>
                <li>
                  Seluruh halaman <code className={styles.inlineCode}>/admin/*</code> diset{" "}
                  <code className={styles.inlineCode}>robots: noindex, nofollow</code>.
                </li>
                <li>
                  <code className={styles.inlineCode}>/sitemap.xml</code> otomatis menyertakan URL
                  artikel Vokasipedia dan kabinet yang berstatus Published.
                </li>
                <li>
                  <code className={styles.inlineCode}>next.config.mjs</code> menerapkan{" "}
                  <code className={styles.inlineCode}>X-Frame-Options: DENY</code>,{" "}
                  <code className={styles.inlineCode}>CSP frame-ancestors &apos;none&apos;</code>,
                  dan <code className={styles.inlineCode}>X-Content-Type-Options: nosniff</code>.
                </li>
                <li>
                  Validasi semua input URL dengan{" "}
                  <code className={styles.inlineCode}>validateHttpUrl()</code> di{" "}
                  <code className={styles.inlineCode}>src/lib/security.js</code>.
                </li>
              </ul>
            </div>
          </div>

          <div>
            <h3 className={styles.subHeading}>Checklist Serah Terima / Estafet Kepengurusan</h3>
            <ul className={styles.checkList}>
              {HANDOVER_CHECKLIST.map((item) => (
                <li key={item} className={styles.checkItem}>
                  <CheckCircleIcon size={18} className={styles.checkIcon} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          7. TUTORIAL FITUR ADMIN
         ══════════════════════════════════════════════════════════ */}
      <section id="panduan-admin" className={styles.sectionCard}>
        <div className={styles.sectionHead}>
          <div className={styles.sectionTitleGroup}>
            <span className={styles.sectionIcon}>
              <ChecklistMinimalisticIcon size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 className={styles.sectionTitle}>Tutorial Fitur Admin &amp; Penjelasannya</h2>
              <p className={styles.sectionSub}>
                Panduan operasional setiap modul pada Admin Panel BEM KM SV UGM.
              </p>
            </div>
          </div>
        </div>

        <div className={styles.sectionBody}>
          <div className={styles.guideGrid}>
            {ADMIN_GUIDES.map((guide) => (
              <div key={guide.title} className={styles.guideCard}>
                <div className={styles.guideHeader}>
                  <h3 className={styles.guideTitle}>{guide.title}</h3>
                  <span className={styles.guideRoute}>{guide.route}</span>
                </div>
                <ul className={styles.guideList}>
                  {guide.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          8. MARKDOWN KONTEKS AI (AI_CONTEXT.md)
         ══════════════════════════════════════════════════════════ */}
      <section id="konteks-ai" className={styles.sectionCard}>
        <div className={styles.sectionHead}>
          <div className={styles.sectionTitleGroup}>
            <span className={styles.sectionIcon}>
              <CpuBoltIcon size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 className={styles.sectionTitle}>Markdown Konteks AI (AI_CONTEXT.md)</h2>
              <p className={styles.sectionSub}>
                Tersinkronisasi langsung dengan{" "}
                <code className={styles.inlineCode}>AI_CONTEXT.md</code> &amp;{" "}
                <code className={styles.inlineCode}>AGENTS.md</code> di root repository.
              </p>
            </div>
          </div>

          <div className={styles.aiActions}>
            <button type="button" onClick={handleCopyAiContext} className={styles.btnPrimary}>
              {aiCopied ? (
                <>
                  <CheckCircleIcon size={16} aria-hidden="true" />
                  <span>Markdown Tersalin</span>
                </>
              ) : (
                <>
                  <CopyIcon size={16} aria-hidden="true" />
                  <span>Salin Konteks AI</span>
                </>
              )}
            </button>
            <button type="button" onClick={handleDownloadAiContext} className={styles.btnGhost}>
              <DownloadMinimalisticIcon size={16} aria-hidden="true" />
              <span>Unduh .md</span>
            </button>
            <button
              type="button"
              onClick={() => setAiExpanded((prev) => !prev)}
              className={styles.btnGhost}
            >
              <span>{aiExpanded ? "Ringkas Tampilan" : "Tampilkan Penuh"}</span>
            </button>
          </div>
        </div>

        <div className={styles.sectionBody}>
          <div className={styles.callout}>
            <Book2Icon size={18} className={styles.calloutIcon} aria-hidden="true" />
            <p>
              <strong>Akses Otomatis untuk AI Coding Assistant:</strong> File{" "}
              <code className={styles.inlineCode}>AI_CONTEXT.md</code> dan{" "}
              <code className={styles.inlineCode}>AGENTS.md</code> di root repository otomatis
              dibaca oleh AI (Antigravity, Cursor, Claude Code, Codex, Copilot) saat menambah atau
              memperbaiki fitur. Untuk AI berbasis chat (ChatGPT / Gemini / Claude web), klik{" "}
              <strong>Salin Konteks AI</strong> lalu tempelkan bersama prompt Anda.
            </p>
          </div>

          <div className={styles.codeBlock}>
            <div className={styles.codeHeader}>
              <span className={styles.codeLabel}>AI_CONTEXT.md (Live dari Repository)</span>
              <span className={styles.codeLabel}>
                {aiContextMarkdown.split("\n").length} baris
              </span>
            </div>
            <div className={`${styles.aiViewer} ${aiExpanded ? styles.aiViewerExpanded : ""}`}>
              <pre className={styles.codePre}>
                <code>{aiContextMarkdown}</code>
              </pre>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
