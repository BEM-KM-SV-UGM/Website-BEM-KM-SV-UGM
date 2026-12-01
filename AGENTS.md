# Panduan Otomatis untuk AI Agent — Website BEM KM SV UGM

Sebelum menambah fitur, melakukan refactor, atau memperbaiki bug pada repositori ini, **WAJIB membaca `AI_CONTEXT.md`** di root project sebagai referensi utama arsitektur, database, design system, dan konvensi kode.

## Ringkasan Aturan Kritis

1. **JavaScript + JSX Only**: Dilarang membuat file `.ts` atau `.tsx`. Gunakan `.js` untuk logic/page/config/actions dan `.jsx` untuk komponen React.
2. **Styling**: Gunakan **CSS Modules** (`*.module.css`) dan token CSS variables dari `src/app/globals.css`. Jangan gunakan Tailwind CSS atau warna hex/spacing mentah.
3. **Icons**: Wajib gunakan **Solar Icons** (`@solar-icons/react/line-duotone/<icon-name>`).
4. **Admin Security**:
   - Setiap halaman baru di `src/app/admin/**` wajib memanggil `requireAdmin(allowedRoles)` dari `@/lib/auth`.
   - Setiap Server Action wajib memanggil `requireActionRole(allowedRoles)`.
   - Validasi seluruh URL input pengguna dengan `validateHttpUrl()` dari `@/lib/security`.
   - Upload media wajib melalui `uploadToImageKit()` di `@/lib/uploadImage`.
5. **Next.js 15 App Router**: `params` dan `searchParams` pada route dinamis adalah Promise — selalu gunakan `await params`.
6. **Git Workflow**: Jangan push langsung ke `main` atau `develop`. Bekerja di branch `feature/*` atau `fix/*` dari `develop`, gunakan Conventional Commits (`feat:`, `fix:`, `docs:`, `style:`, `refactor:`, `chore:`), review & merge ke `develop` terlebih dahulu sebelum merge ke `main`.
7. **Verifikasi**: Pastikan `npm run lint` dan `npm run build` berjalan bersih tanpa error setelah setiap perubahan.
8. **Sinkronisasi Dokumentasi**: Jika menambah tabel database, environment variable, route admin baru, atau mengubah arsitektur, perbarui juga `AI_CONTEXT.md` (yang otomatis tersinkronisasi dengan halaman `/admin/dokumentasi`).
