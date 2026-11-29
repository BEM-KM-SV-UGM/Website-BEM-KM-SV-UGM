-- =====================================================================
-- Security Hardening: Role-Based RLS & Privilege Lockdown (Idempotent)
-- Jalankan langsung di Supabase Dashboard -> SQL Editor
-- =====================================================================

-- 1. Cabut hak tulis dari role publik `anon` (hanya boleh SELECT sesuai RLS)
revoke insert, update, delete, truncate, references, trigger
  on all tables in schema public from anon;
grant usage on schema public to anon, authenticated, service_role;
grant select on all tables in schema public to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- 2. Helper function pengecekan role (SECURITY DEFINER + search_path terkunci)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('super_admin', 'admin')
  );
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'super_admin'
  );
$$;

create or replace function public.is_editor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'editor'
  );
$$;

-- 3. Pastikan RLS aktif di semua tabel
alter table public.profiles enable row level security;
alter table public.faqs enable row level security;
alter table public.faq_categories enable row level security;
alter table public.articles enable row level security;
alter table public.article_categories enable row level security;
alter table public.cabinets enable row level security;
alter table public.cabinet_reports enable row level security;
alter table public.gallery_items enable row level security;
alter table public.gallery_categories enable row level security;
alter table public.aduan_links enable row level security;
alter table public.univokasi_contents enable row level security;
alter table public.site_settings enable row level security;
alter table public.activity_logs enable row level security;

-- 4. Ganti policy lama yang terlalu longgar (`auth.role() = 'authenticated'`)

-- PROFILES
drop policy if exists "admin read own profile" on public.profiles;
drop policy if exists "profiles read own or admin" on public.profiles;
drop policy if exists "super_admin manage profiles" on public.profiles;

create policy "profiles read own or admin"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "super_admin manage profiles"
  on public.profiles for all
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- ARTICLES (Admin penuh, Editor hanya milik sendiri)
drop policy if exists "admin full access articles" on public.articles;
drop policy if exists "editor read own articles" on public.articles;
drop policy if exists "editor insert own articles" on public.articles;
drop policy if exists "editor update own articles" on public.articles;

create policy "admin full access articles"
  on public.articles for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "editor read own articles"
  on public.articles for select
  using (public.is_editor() and created_by = auth.uid());

create policy "editor insert own articles"
  on public.articles for insert
  with check (public.is_editor() and created_by = auth.uid());

create policy "editor update own articles"
  on public.articles for update
  using (public.is_editor() and created_by = auth.uid())
  with check (public.is_editor() and created_by = auth.uid());

-- FAQS & FAQ CATEGORIES (Khusus super_admin & admin)
drop policy if exists "admin full access faqs" on public.faqs;
create policy "admin full access faqs"
  on public.faqs for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admin full access faq_categories" on public.faq_categories;
create policy "admin full access faq_categories"
  on public.faq_categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- ARTICLE CATEGORIES
drop policy if exists "admin full access article_categories" on public.article_categories;
create policy "admin full access article_categories"
  on public.article_categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- CABINETS & CABINET REPORTS
drop policy if exists "admin full access cabinets" on public.cabinets;
create policy "admin full access cabinets"
  on public.cabinets for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admin full access cabinet_reports" on public.cabinet_reports;
create policy "admin full access cabinet_reports"
  on public.cabinet_reports for all
  using (public.is_admin())
  with check (public.is_admin());

-- GALLERY ITEMS & CATEGORIES
drop policy if exists "admin full access gallery" on public.gallery_items;
create policy "admin full access gallery"
  on public.gallery_items for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admin full access gallery_categories" on public.gallery_categories;
create policy "admin full access gallery_categories"
  on public.gallery_categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- ADUAN LINKS, UNIVOKASI CONTENTS, SITE SETTINGS
drop policy if exists "admin full access aduan_links" on public.aduan_links;
create policy "admin full access aduan_links"
  on public.aduan_links for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admin full access univokasi_contents" on public.univokasi_contents;
create policy "admin full access univokasi_contents"
  on public.univokasi_contents for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admin full access site_settings" on public.site_settings;
create policy "admin full access site_settings"
  on public.site_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- ACTIVITY LOGS
drop policy if exists "admin read activity_logs" on public.activity_logs;
drop policy if exists "staff insert activity_logs" on public.activity_logs;

create policy "admin read activity_logs"
  on public.activity_logs for select
  using (public.is_admin());

create policy "staff insert activity_logs"
  on public.activity_logs for insert
  with check (public.is_admin() or public.is_editor());
