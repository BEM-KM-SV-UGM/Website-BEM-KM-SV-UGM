-- Tambah kolom Narahubung Medpart & foto profil narahubung pada tabel site_settings
-- Jalankan di Supabase Dashboard -> SQL Editor

alter table public.site_settings
  add column if not exists contact_avatar_url text,
  add column if not exists contact_avatar_id text,
  add column if not exists medpart_name text,
  add column if not exists medpart_division text,
  add column if not exists medpart_whatsapp_url text,
  add column if not exists medpart_avatar_url text,
  add column if not exists medpart_avatar_id text;
