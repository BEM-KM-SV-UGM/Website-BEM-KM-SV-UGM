## Ringkasan Perubahan

<!-- Jelaskan secara singkat fitur, perbaikan bug, atau perubahan yang dilakukan -->

## Alur Branch

- [ ] PR ini berasal dari branch `feature/*`, `fix/*`, atau `docs/*` dengan target **`develop`**
- [ ] Atau PR ini adalah rilis dari **`develop`** ke **`main`** setelah seluruh fitur lolos review

## Checklist Wajib

- [ ] Menggunakan **JavaScript + JSX** saja (tidak ada file `.ts` / `.tsx`)
- [ ] Styling memakai **CSS Modules** dan token dari `src/app/globals.css` (tanpa Tailwind / hex mentah)
- [ ] Ikon memakai **Solar Icons** (`@solar-icons/react/line-duotone/*`)
- [ ] Format commit mengikuti **Conventional Commits** (`feat:`, `fix:`, `docs:`, `style:`, `refactor:`, `chore:`)
- [ ] `npm run lint` berjalan bersih tanpa error
- [ ] `npm run build` sukses tanpa error
- [ ] Tidak ada file rahasia (`.env.local`, API key) yang ikut ter-commit
- [ ] Jika ada perubahan arsitektur, tabel database, atau route admin baru, `AI_CONTEXT.md` sudah diperbarui
