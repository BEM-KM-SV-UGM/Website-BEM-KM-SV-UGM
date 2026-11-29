-- Migrasi: buat aduan_links modular (bisa tambah form apa saja, edit catatan/label tombol, atur urutan, & aktif/nonaktif)
alter table aduan_links drop constraint if exists aduan_links_type_check;

alter table aduan_links
  add column if not exists note text,
  add column if not exists button_label text,
  add column if not exists sort_order integer not null default 0,
  add column if not exists active boolean not null default true;

-- Pastikan Survei Kepuasan & Aduan & Aspirasi tersimpan di DB beserta catatan & label tombol default
insert into aduan_links (type, title, description, note, button_label, form_url, sort_order, active)
values
  (
    'survey',
    'Survei Kepuasan Mahasiswa',
    'Survei berkala untuk mengukur kepuasan mahasiswa Sekolah Vokasi terhadap fasilitas kampus, kebijakan akademik, serta kinerja BEM KM SV UGM.',
    'Data responden dijamin kerahasiaannya dan digunakan untuk perbaikan layanan mahasiswa.',
    'Isi Form Survei',
    '',
    1,
    true
  ),
  (
    'report',
    'Aduan & Aspirasi Mahasiswa',
    'Layanan penerimaan aspirasi, pengaduan fasilitas, kendala biaya kuliah/UKT, dan advokasi akademik mahasiswa Sekolah Vokasi UGM.',
    'Aduan akan ditindaklanjuti langsung oleh Kementerian Advokasi dan Kesejahteraan Mahasiswa.',
    'Kirim Aduan',
    '',
    2,
    true
  )
on conflict (type) do update
set
  note = coalesce(nullif(aduan_links.note, ''), excluded.note),
  button_label = coalesce(nullif(aduan_links.button_label, ''), excluded.button_label),
  sort_order = case when aduan_links.sort_order = 0 then excluded.sort_order else aduan_links.sort_order end;
