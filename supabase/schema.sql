-- Jalankan di Supabase Dashboard -> SQL Editor

create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique,
  username text unique not null,
  role text not null default 'admin' check (role in ('super_admin', 'admin', 'editor')),
  division text,
  created_at timestamptz default now()
);

create table if not exists faq_categories (
  id serial primary key,
  name text not null,
  created_at timestamptz default now()
);

create table if not exists faqs (
  id serial primary key,
  question text not null,
  answer text not null,
  category_id int references faq_categories(id) on delete set null,
  order_num int default 0,
  published boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists article_categories (
  id serial primary key,
  name text not null unique
);

create table if not exists articles (
  id serial primary key,
  slug text unique not null,
  title text not null,
  author text not null,
  excerpt text,
  content text,
  thumbnail_url text,
  thumbnail_id text,
  category_id int references article_categories(id) on delete set null,
  division text,
  divisions jsonb default '[]'::jsonb,
  ministry text,
  involved_people jsonb default '[]'::jsonb,
  documentation_photos jsonb default '[]'::jsonb,
  featured boolean default false,
  published boolean default false,
  published_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  deleted_at timestamptz
);

create table if not exists cabinets (
  id serial primary key,
  slug text unique not null,
  name text not null,
  year int not null,
  logo_url text,
  logo_id text,
  hero_image_url text,
  hero_image_id text,
  video_url text,
  vision text,
  mission text[],
  direction text,
  active boolean default false,
  published boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  deleted_at timestamptz
);

create table if not exists cabinet_reports (
  id serial primary key,
  cabinet_id int references cabinets(id) on delete cascade,
  type text not null check (type in ('mid_year', 'end_year')),
  file_url text not null,
  file_id text,
  created_at timestamptz default now()
);

create table if not exists gallery_categories (
  id serial primary key,
  name text not null unique
);

create table if not exists gallery_items (
  id serial primary key,
  name text not null,
  description text,
  image_url text not null,
  image_id text,
  category_id int references gallery_categories(id) on delete set null,
  created_at timestamptz default now(),
  deleted_at timestamptz
);

create table if not exists aduan_links (
  id serial primary key,
  type text not null unique,
  title text not null,
  description text,
  note text,
  button_label text,
  form_url text not null default '',
  sort_order integer not null default 0,
  active boolean not null default true,
  updated_at timestamptz default now()
);

create table if not exists univokasi_contents (
  id serial primary key,
  section text not null unique,
  content jsonb not null,
  updated_at timestamptz default now()
);

create table if not exists site_settings (
  id int primary key default 1 check (id = 1),
  contact_name text,
  contact_division text,
  whatsapp_url text,
  contact_avatar_url text,
  contact_avatar_id text,
  medpart_name text,
  medpart_division text,
  medpart_whatsapp_url text,
  medpart_avatar_url text,
  medpart_avatar_id text,
  email text,
  instagram_url text,
  youtube_url text,
  tiktok_url text,
  updated_at timestamptz default now()
);

create table if not exists activity_logs (
  id bigserial primary key,
  user_id uuid references profiles(id),
  action text not null,
  table_name text,
  record_id text,
  metadata jsonb,
  created_at timestamptz default now()
);

-- Row Level Security
alter table profiles enable row level security;
alter table faqs enable row level security;
alter table articles enable row level security;
alter table cabinets enable row level security;
alter table gallery_items enable row level security;
alter table activity_logs enable row level security;

create policy "public read published articles"
  on articles for select using (published = true and deleted_at is null);

create policy "public read published faqs"
  on faqs for select using (published = true);

create policy "public read active cabinet"
  on cabinets for select using (published = true and deleted_at is null);

create policy "public read gallery"
  on gallery_items for select using (deleted_at is null);

-- Helper role-based RLS (SECURITY DEFINER + search_path terkunci)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('super_admin', 'admin')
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
    select 1 from public.profiles
    where id = auth.uid() and role = 'super_admin'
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
    select 1 from public.profiles
    where id = auth.uid() and role = 'editor'
  );
$$;

create policy "admin full access articles"
  on articles for all using (public.is_admin()) with check (public.is_admin());

create policy "editor read own articles"
  on articles for select using (public.is_editor() and created_by = auth.uid());

create policy "editor insert own articles"
  on articles for insert with check (public.is_editor() and created_by = auth.uid());

create policy "editor update own articles"
  on articles for update
  using (public.is_editor() and created_by = auth.uid())
  with check (public.is_editor() and created_by = auth.uid());

create policy "admin full access faqs"
  on faqs for all using (public.is_admin()) with check (public.is_admin());

create policy "admin full access cabinets"
  on cabinets for all using (public.is_admin()) with check (public.is_admin());

create policy "admin full access gallery"
  on gallery_items for all using (public.is_admin()) with check (public.is_admin());

create policy "profiles read own or admin"
  on profiles for select using (auth.uid() = id or public.is_admin());

create policy "super_admin manage profiles"
  on profiles for all using (public.is_super_admin()) with check (public.is_super_admin());


-- Grant akses minimal (anon hanya boleh SELECT sesuai RLS)
grant usage on schema public to anon, authenticated, service_role;
revoke insert, update, delete, truncate, references, trigger on all tables in schema public from anon;
grant select on all tables in schema public to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

-- Policy tambahan untuk tabel referensi & konten admin
alter table faq_categories enable row level security;
alter table article_categories enable row level security;
alter table gallery_categories enable row level security;
alter table cabinet_reports enable row level security;
alter table aduan_links enable row level security;
alter table univokasi_contents enable row level security;
alter table site_settings enable row level security;

create policy "public read faq_categories" on faq_categories for select using (true);
create policy "public read article_categories" on article_categories for select using (true);
create policy "public read gallery_categories" on gallery_categories for select using (true);
create policy "public read cabinet_reports" on cabinet_reports for select using (true);
create policy "public read aduan_links" on aduan_links for select using (true);
create policy "public read univokasi_contents" on univokasi_contents for select using (true);
create policy "public read site_settings" on site_settings for select using (true);

create policy "admin full access faq_categories" on faq_categories for all using (public.is_admin()) with check (public.is_admin());
create policy "admin full access article_categories" on article_categories for all using (public.is_admin()) with check (public.is_admin());
create policy "admin full access gallery_categories" on gallery_categories for all using (public.is_admin()) with check (public.is_admin());
create policy "admin full access cabinet_reports" on cabinet_reports for all using (public.is_admin()) with check (public.is_admin());
create policy "admin full access aduan_links" on aduan_links for all using (public.is_admin()) with check (public.is_admin());
create policy "admin full access univokasi_contents" on univokasi_contents for all using (public.is_admin()) with check (public.is_admin());
create policy "admin full access site_settings" on site_settings for all using (public.is_admin()) with check (public.is_admin());

-- Constraint 14 Biro / Kementerian / Pengurus Inti pada tabel articles
alter table articles drop constraint if exists articles_division_check;
alter table articles add constraint articles_division_check check (
  division is null or division in (
    'Pengurus Inti',
    'Biro Sekretaris Kabinet',
    'Biro Bendahara Kabinet',
    'Biro Pengembangan Sumber Daya Manusia',
    'Biro Kewirausahaan dan Kemitraan',
    'Biro Media dan Informasi',
    'Kementerian Kajian Strategis',
    'Kementerian Kesejahteraan Mahasiswa',
    'Kementerian Manajemen Isu dan Opini',
    'Kementerian Minat dan Bakat',
    'Kementerian Riset Aplikatif dan Keilmuan',
    'Kementerian Sinergi Mahasiswa',
    'Kementerian Jaringan Eksternal',
    'Kementerian Sosial Masyarakat'
  )
);

-- Kolom tambahan Vokasipedia (multi biro, pihak terlibat, dokumentasi eksternal)
alter table articles add column if not exists divisions jsonb default '[]'::jsonb;
alter table articles add column if not exists involved_people jsonb default '[]'::jsonb;
alter table articles add column if not exists documentation_photos jsonb default '[]'::jsonb;
