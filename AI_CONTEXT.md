# AI Context — Website BEM KM SV UGM

> **Single Source of Truth untuk AI Coding Assistant & Developer.**
> Dokumen ini memuat arsitektur, tech stack, design system, skema database, autentikasi, keamanan, dan konvensi kode **aktual** dari Website BEM KM SV UGM (`https://bemkmsvugm.com`).
> File ini juga ditampilkan secara langsung di halaman `/admin/dokumentasi` (khusus Admin & Super Admin) agar dapat disalin/diunduh kapan saja.

---

## 1. Ringkasan Project & Tech Stack

- **Repository**: `https://github.com/BEM-KM-SV-UGM/Website-BEM-KM-SV-UGM.git`
- **Production URL**: `https://bemkmsvugm.com` (di-deploy via **Vercel**)
- **Framework**: Next.js `15.5.x` (App Router, Server Components & Server Actions)
- **UI Library**: React `19.0.x`
- **Bahasa**: **JavaScript + JSX saja** (`.js` untuk logic/page/config/hook/actions, `.jsx` untuk component). **DILARANG** membuat file `.ts` / `.tsx`.
- **Styling**: **Vanilla CSS + CSS Modules** (`*.module.css`) dengan Design System Tokens di `src/app/globals.css`. **TIDAK menggunakan Tailwind CSS**.
- **Font**: `Plus Jakarta Sans` via `next/font/google` (`--font-plus-jakarta-sans` → `--font-sans`).
- **Icon Library**: **Solar Icons** (`@solar-icons/react` v2.3.x) — gunakan sub-path per icon seperti `@solar-icons/react/line-duotone/document-text` agar tree-shaking optimal.
- **Database & Auth**: **Supabase** (`@supabase/supabase-js` + `@supabase/ssr`) dengan PostgreSQL + Row Level Security (RLS).
- **Media Storage & CDN**: **ImageKit** (`imagekit` v6) + optimasi server-side menggunakan **Sharp** (`sharp` v0.35.x) yang otomatis mengonversi gambar ke WebP, resize sesuai folder preset, dan strip EXIF.
- **Analytics & SEO**: Google Analytics, Google Search Console, dynamic `src/app/sitemap.js`, dan `src/app/robots.js`.

---

## 2. Perintah Dasar & Environment Variables

```bash
npm install          # install dependency
npm run dev          # jalankan development server → http://localhost:3000
npm run lint         # cek ESLint (eslint-config-next / core-web-vitals)
npm run build        # production build (wajib lolos sebelum PR)
npm run start        # jalankan hasil production build
```

File `.env.local` (salin dari `.env.example`, **JANGAN PERNAH di-commit**):

| Variable | Scope | Fungsi |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Client & Server | URL publik situs (`https://bemkmsvugm.com` / `http://localhost:3000`) |
| `SUPERADMIN_EMAIL` | Server only | Email akun Super Admin utama (default `bemkm.sv@ugm.ac.id`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Client & Server | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client & Server | Publishable/Anon key Supabase (tunduk pada RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Secret key Supabase (bypass RLS, dipakai di `createAdminClient()` untuk kelola user/auth admin) |
| `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` | Client & Server | Endpoint CDN ImageKit (`https://ik.imagekit.io/...`) |
| `NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY` | Client & Server | Public key ImageKit |
| `IMAGEKIT_PRIVATE_KEY` | Server only | Private key ImageKit untuk upload/delete di server |

---

## 3. Struktur Direktori Utama

```text
├── AI_CONTEXT.md                # Dokumen ini (konteks lengkap untuk AI & /admin/dokumentasi)
├── AGENTS.md                    # Instruksi otomatis untuk AI agent (merujuk ke AI_CONTEXT.md)
├── next.config.mjs              # Security headers, Server Actions bodySizeLimit 12mb, ImageKit/YouTube remotePatterns
├── supabase/
│   ├── schema.sql               # Skema tabel lengkap, RLS policies, helper is_admin()/is_super_admin()/is_editor()
│   ├── security_hardening_rls.sql
│   ├── modular_aduan_links.sql
│   └── add_medpart_contact.sql
└── src/
    ├── middleware.js            # Proteksi route /admin/* (session Supabase + pembatasan role Editor)
    ├── config/
    │   ├── navigation.js        # Menu navigasi publik utama
    │   └── site.js              # Metadata & fallback kontak situs
    ├── lib/
    │   ├── auth.js              # getCurrentAdmin(), requireAdmin(roles), requireActionRole(roles), generateTemporaryPassword()
    │   ├── supabase/            # client.js (browser) & server.js (createClient, createAdminClient)
    │   ├── imagekit.js          # Instance ImageKit server-side
    │   ├── uploadImage.js       # uploadToImageKit() (Sharp WebP + PDF magic-byte check) & deleteFromImageKit()
    │   ├── security.js          # validateHttpUrl() untuk cegah Stored XSS (javascript:, data:)
    │   ├── seo.js               # getSiteUrl() & helper metadata
    │   ├── site-settings.js     # Ambil pengaturan kontak & medsos dari tabel site_settings
    │   ├── bemDivisions.js      # Daftar 14 Biro / Kementerian / Pengurus Inti BEM KM SV UGM
    │   ├── articleContent.js    # Helper parsing/sanitasi konten artikel Vokasipedia
    │   └── articleMedia.js      # Helper media/dokumentasi artikel
    ├── components/
    │   ├── ui/                  # Komponen generik (Button, Card, Chip, Modal, Input, Select, Table, Pagination, dll.)
    │   ├── layout/              # Navbar, Footer, MobileMenu, PublicShell, AdminSidebar, TopProgressBar
    │   └── shared/              # ContactConfirmModal, EmptyState, ErrorState, Loading, SectionTitle
    ├── features/                # Modul fitur publik (components, services, data)
    │   ├── home/
    │   ├── kesekretariatan/
    │   ├── vokasipedia/
    │   ├── uni-vokasi/
    │   ├── aduan-vokasi/
    │   ├── galeri/
    │   └── faq/
    └── app/
        ├── globals.css          # SELURUH Design System Tokens (:root) + reset + .container
        ├── layout.js            # Root layout (Plus Jakarta Sans, metadata SEO, PublicShell)
        ├── page.js              # / (Beranda)
        ├── kesekretariatan/     # /kesekretariatan & /kesekretariatan/[slug]
        ├── vokasipedia/         # /vokasipedia & /vokasipedia/[slug]
        ├── uni-vokasi/          # /uni-vokasi, /uni-vokasi/keluarga-mahasiswa, /uni-vokasi/bso
        ├── aduan-vokasi/        # /aduan-vokasi
        ├── galeri/              # /galeri
        ├── faq/                 # /faq
        ├── api/imagekit-auth/   # Endpoint auth ImageKit
        └── admin/               # Panel Admin (noindex, nofollow, dilindungi middleware + requireAdmin)
            ├── layout.js        # AdminSidebar + main content shell
            ├── page.js          # Dashboard KPI, grafik publikasi 6 bulan, status layanan, SEO & GA links
            ├── login/           # Autentikasi Supabase
            ├── vokasipedia/     # CRUD Artikel + RichArticleEditor (Admin, Super Admin, Editor)
            ├── galeri/          # CRUD Galeri + picker foto dokumentasi artikel (Admin & Super Admin)
            ├── kabinet/         # CRUD Kabinet & LPJ Tengah/Akhir Tahun (Admin & Super Admin)
            ├── univokasi/       # Kelola konten Keluarga Mahasiswa & BSO (Admin & Super Admin)
            ├── aduan/           # Kelola layanan & tautan Aduan Vokasi modular (Admin & Super Admin)
            ├── faq/             # CRUD FAQ & Kategori (Admin & Super Admin)
            ├── kontak/          # Pengaturan Narahubung Utama, Media Partner, & Medsos (Admin & Super Admin)
            ├── pengguna/        # Kelola Akun Admin/Editor (Super Admin penuh, Admin lihat Daftar Editor)
            ├── profil/          # Profil Saya & Ganti Password (Semua role)
            └── dokumentasi/     # Dokumentasi Teknis, Domain Timer, Design System & AI Context (Admin & Super Admin)
```

---

## 4. Sistem Role, Autentikasi & Keamanan

Terdapat **3 level role** pada tabel `profiles`:

1. **`super_admin`** — Email wajib cocok dengan `SUPERADMIN_EMAIL` (`bemkm.sv@ugm.ac.id`). Akses penuh ke seluruh panel admin, termasuk membuat/menghapus/mereset akun `admin` dan `editor` di `/admin/pengguna`.
2. **`admin`** — Akses penuh ke seluruh konten (`Vokasipedia`, `Galeri`, `Kabinet`, `Uni Vokasi`, `Aduan Vokasi`, `FAQ`, `Kontak & Medsos`, `Dokumentasi`), melihat daftar editor di `/admin/pengguna`, dan mengelola profil sendiri.
3. **`editor`** — Hanya dapat mengakses `/admin` (Dashboard ringkas artikel miliknya), `/admin/vokasipedia` (hanya CRUD artikel yang dibuatnya sendiri — ditegakkan oleh RLS `created_by = auth.uid()`), dan `/admin/profil`.

**Lapisan Proteksi Wajib (Defense in Depth):**
- **Middleware (`src/middleware.js`)**: Memblokir akses ke `/admin/*` tanpa sesi valid dan otomatis me-redirect `editor` ke `/admin` jika mencoba membuka rute di luar `/admin`, `/admin/vokasipedia`, atau `/admin/profil`.
- **Page Guard (`requireAdmin(allowedRoles)`)**: Wajib dipanggil di setiap Server Component `src/app/admin/**/page.js`. Contoh khusus Admin & Super Admin: `await requireAdmin(["super_admin", "admin"])`.
- **Server Action Guard (`requireActionRole(allowedRoles)`)**: Wajib dipanggil di setiap mutasi Server Action.
- **RLS PostgreSQL (`supabase/schema.sql`)**: Fungsi `is_admin()`, `is_super_admin()`, dan `is_editor()` menggunakan `SECURITY DEFINER` dengan `set search_path = public`. Role `anon` hanya memiliki izin `SELECT` pada data terpublikasi.
- **URL Validation**: Gunakan `validateHttpUrl()` dari `@/lib/security` untuk semua input URL eksternal guna mencegah Stored XSS.
- **Security Headers (`next.config.mjs`)**: `X-Frame-Options: DENY`, `CSP frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `poweredByHeader: false`.

---

## 5. Skema Database Supabase (Ringkasan Tabel)

| Tabel | Kegunaan Utama |
|---|---|
| `profiles` | Data user admin (`id`, `email`, `username`, `role`, `division`) terhubung ke `auth.users` |
| `articles` & `article_categories` | Artikel Vokasipedia (`slug`, `title`, `author`, `content`, `thumbnail_url`, `divisions` JSONB, `involved_people` JSONB, `documentation_photos` JSONB, `featured`, `published`, `deleted_at`) |
| `cabinets` & `cabinet_reports` | Data kabinet per tahun (`slug`, `name`, `year`, `vision`, `mission[]`, `direction`, `video_url`, `active`, `published`) & laporan LPJ (`mid_year`, `end_year`) |
| `gallery_items` & `gallery_categories` | Media galeri & kategori |
| `aduan_links` | Daftar layanan Aduan Vokasi modular (`type`, `title`, `description`, `note`, `button_label`, `form_url`, `sort_order`, `active`) |
| `univokasi_contents` | Konten terstruktur JSONB halaman Uni-Vokasi (Keluarga Mahasiswa & BSO) |
| `faqs` & `faq_categories` | Pertanyaan FAQ (`question`, `answer`, `order_num`, `published`) |
| `site_settings` | Single-row (`id = 1`) untuk Narahubung Utama, Narahubung Medpart, Email, Instagram, YouTube, TikTok |
| `activity_logs` | Log aktivitas perubahan data |

---

## 6. Design System & Konvensi UI

**DILARANG menulis nilai hex atau ukuran mentah di CSS Module** — selalu gunakan CSS Custom Properties dari `src/app/globals.css`:

- **Primary (Biru BEM)**: `--primary-10` (10% tint), `--primary-100` (`#cfe1fd`), `--primary-200` (`#a1c1fb`), `--primary-300` (`#709cf3`), `--primary-400` (`#174dda` — utama), `--primary-500` (`#103bbb` — hover), `--primary-600` (`#0b2b9c`), `--primary-700` (`#041468`)
- **Secondary (Kuning/Emas Vokasi)**: `--secondary-10`, `--secondary-100` (`#fff3cf`) hingga `--secondary-700` (`#692900`), utama `--secondary-500` (`#d68200`)
- **Neutral**: `--neutral-100` (`#ffffff`) hingga `--neutral-1000` (`#2b4774` — warna teks utama), `--neutral-800` (`#7085ae` — muted), `--neutral-500` (`#e9edf7` — border), `--neutral-300` (`#f6f8fd` — surface)
- **Status**: `--green-10/100/200`, `--red-10/100/200`, `--yellow-10/100/200`
- **Tipografi (`Plus Jakarta Sans`)**:
  - Heading: `--text-h1` (68px) s.d. `--text-h7` (22px) beserta `--lh-h1`..`--lh-h7`
  - Body: `--text-b1` (18px), `--text-b2` (16px default), `--text-b3` (14px), `--text-b4` (12px), `--text-b5` (10px)
- **Spacing**: `--spacing-0` (2px), `--spacing-1` (4px), `--spacing-2` (8px), `--spacing-3` (12px), `--spacing-4` (16px), `--spacing-5` (20px), `--spacing-6` (24px), `--spacing-7` (32px), `--spacing-8` (40px), `--spacing-9` (48px), `--spacing-10` (56px)
- **Radius**: `--radius-1` (4px) s.d. `--radius-7` (32px), `--radius-full` (999px)
- **Shadow**: `--shadow-e1`, `--shadow-e2`, `--shadow-e3`
- **Icon**: Wajib gunakan **Solar Icons** (`@solar-icons/react/line-duotone/<icon-name>`), bukan Lucide/Heroicons/FontAwesome.

---

## 7. Pipeline Upload Media (ImageKit + Sharp)

Semua upload gambar/PDF di server WAJIB lewat `uploadToImageKit(file, folder)` di `src/lib/uploadImage.js`:
- Folder yang diizinkan:
  - `/bem-km-sv/articles/` (max 1600×900, WebP q=76)
  - `/bem-km-sv/gallery/` (max 1400×1400, WebP q=76)
  - `/bem-km-sv/cabinets/` (max 1920×1080, WebP q=78)
  - `/bem-km-sv/contacts/` (max 256×256, WebP q=78)
  - `/bem-km-sv/reports/` (khusus PDF, max 10 MB, validasi magic bytes `%PDF-`)
- Saat mengganti/menghapus gambar, selalu panggil `deleteFromImageKit(fileId)` agar kuota storage ImageKit tidak penuh.
- Batas body Server Actions di `next.config.mjs` adalah `12mb`.

---

## 8. Aturan Git Workflow & Proteksi GitHub

1. **Jangan pernah push langsung ke `main` atau `develop`.**
2. Selalu buat branch baru dari `develop` yang terbaru: `feature/<nama-fitur>`, `fix/<nama-bug>`, atau `docs/<nama-dokumen>`.
3. Gunakan **Conventional Commits**: `feat:`, `fix:`, `docs:`, `style:`, `refactor:`, `chore:` (opsional scope, mis. `feat(admin): tambah halaman dokumentasi`).
4. Buat Pull Request ke branch **`develop`** terlebih dahulu (menggunakan `.github/PULL_REQUEST_TEMPLATE.md`) untuk review & pengecekan otomatis oleh `.github/workflows/ci.yml` (`Lint, Cek Aturan & Build`).
5. Setelah lolos review di `develop` dan terverifikasi aman (`npm run lint` & `npm run build` bersih), baru di-merge ke **`main`** untuk rilis produksi Vercel.

---

## 9. Daftar Aturan Wajib untuk AI Saat Menambah / Memperbaiki Fitur

1. **JavaScript & JSX saja** — jangan pernah buat file `.ts`/`.tsx`.
2. **Jangan tambah Tailwind atau library icon lain** — gunakan CSS Modules + CSS variables dari `src/app/globals.css` + `@solar-icons/react`.
3. **Next.js 15**: `params` dan `searchParams` pada route dinamis adalah Promise — selalu `await params`.
4. **Proteksi Admin**: Setiap page baru di `src/app/admin/*` wajib memanggil `requireAdmin([...])`, setiap Server Action wajib memanggil `requireActionRole([...])`, dan menu sidebar diatur di `src/components/layout/AdminSidebar.jsx`.
5. **Revalidasi Cache**: Setelah mutasi data di Server Actions, panggil `revalidatePath(...)` pada route publik & admin yang terdampak.
6. **Bahasa Indonesia**: Seluruh copywriting UI dan pesan error untuk pengguna/admin menggunakan Bahasa Indonesia yang jelas dan rapi.
7. **Verifikasi**: Selalu jalankan `npm run lint` dan `npm run build` sebelum menyelesaikan perubahan.
