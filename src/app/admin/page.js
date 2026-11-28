import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { DocumentTextIcon } from "@solar-icons/react/line-duotone/document-text";
import { UserIdIcon } from "@solar-icons/react/line-duotone/user-id";
import { LayersIcon } from "@solar-icons/react/line-duotone/layers";
import { GalleryIcon } from "@solar-icons/react/line-duotone/gallery";
import { UserIcon } from "@solar-icons/react/line-duotone/user";
import { ChatRoundQuestionMarkIcon } from "@solar-icons/react/line-duotone/chat-round-question-mark";
import { ShieldUserIcon } from "@solar-icons/react/line-duotone/shield-user";
import { UserCircleIcon } from "@solar-icons/react/line-duotone/user-circle";
import { ArrowRightIcon } from "@solar-icons/react/line-duotone/arrow-right";
import { AltArrowRightIcon } from "@solar-icons/react/line-duotone/alt-arrow-right";
import styles from "./admin-page.module.css";

export const dynamic = "force-dynamic";

export const metadata = { title: "Dashboard Admin | BEM KM SV UGM" };

const ALL_MODULES = [
  { href: "/admin/vokasipedia", label: "Vokasipedia", desc: "Artikel & publikasi", Icon: DocumentTextIcon, roles: ["super_admin", "admin", "editor"] },
  { href: "/admin/aduan", label: "Aduan Vokasi", desc: "Form pengaduan", Icon: UserIdIcon, roles: ["super_admin", "admin"] },
  { href: "/admin/kabinet", label: "Kabinet", desc: "Profil kabinet", Icon: LayersIcon, roles: ["super_admin", "admin"] },
  { href: "/admin/galeri", label: "Galeri", desc: "Foto kegiatan", Icon: GalleryIcon, roles: ["super_admin", "admin"] },
  { href: "/admin/univokasi", label: "Uni Vokasi", desc: "Info uni vokasi", Icon: UserIcon, roles: ["super_admin", "admin"] },
  { href: "/admin/faq", label: "FAQ", desc: "Pertanyaan umum", Icon: ChatRoundQuestionMarkIcon, roles: ["super_admin", "admin"] },
  { href: "/admin/pengguna", label: "Pengguna & Role", desc: "Akses & daftar editor", Icon: ShieldUserIcon, roles: ["super_admin", "admin"] },
  { href: "/admin/profil", label: "Profil Saya", desc: "Username & password", Icon: UserCircleIcon, roles: ["super_admin", "admin", "editor"] },
];

function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function AdminDashboardPage() {
  const { user, profile } = await requireAdmin(["super_admin", "admin", "editor"]);
  const isEditor = profile.role === "editor";
  const supabase = await createClient();

  let totalQuery = supabase
    .from("articles")
    .select("id", { count: "exact", head: true })
    .is("deleted_at", null);
  let pubQuery = supabase
    .from("articles")
    .select("id", { count: "exact", head: true })
    .is("deleted_at", null)
    .eq("published", true);
  let latestQuery = supabase
    .from("articles")
    .select("id, title, division, created_at, published")
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(6);

  if (isEditor) {
    totalQuery = totalQuery.eq("created_by", user.id);
    pubQuery = pubQuery.eq("created_by", user.id);
    latestQuery = latestQuery.eq("created_by", user.id);
  }

  const [articlesRes, pubArticlesRes, latestRes, faqsRes, cabinetsRes, galleryRes] =
    await Promise.all([
      totalQuery,
      pubQuery,
      latestQuery,
      isEditor ? Promise.resolve({ count: 0 }) : supabase.from("faqs").select("id", { count: "exact", head: true }),
      isEditor ? Promise.resolve({ count: 0 }) : supabase.from("cabinets").select("id", { count: "exact", head: true }).is("deleted_at", null),
      isEditor ? Promise.resolve({ count: 0 }) : supabase.from("gallery_items").select("id", { count: "exact", head: true }).is("deleted_at", null),
    ]);

  const totalArticles = articlesRes.count ?? 0;
  const pubArticles = pubArticlesRes.count ?? 0;
  const draftArticles = totalArticles - pubArticles;

  const statCards = isEditor
    ? [
        {
          label: "Artikel Saya",
          value: totalArticles,
          sub: `${pubArticles} published · ${draftArticles} draft`,
          href: "/admin/vokasipedia",
          accent: "primary",
        },
        {
          label: "Published",
          value: pubArticles,
          sub: "Tayang di Vokasipedia",
          href: "/admin/vokasipedia",
          accent: "green",
        },
        {
          label: "Draft",
          value: draftArticles,
          sub: "Belum dipublikasikan",
          href: "/admin/vokasipedia",
          accent: "yellow",
        },
      ]
    : [
        {
          label: "Total Artikel",
          value: totalArticles,
          sub: `${pubArticles} published · ${draftArticles} draft`,
          href: "/admin/vokasipedia",
          accent: "primary",
        },
        {
          label: "FAQ",
          value: faqsRes.count ?? 0,
          sub: "Pertanyaan aktif",
          href: "/admin/faq",
          accent: "secondary",
        },
        {
          label: "Kabinet",
          value: cabinetsRes.count ?? 0,
          sub: "Profil kabinet",
          href: "/admin/kabinet",
          accent: "green",
        },
        {
          label: "Foto Galeri",
          value: galleryRes.count ?? 0,
          sub: "Item media",
          href: "/admin/galeri",
          accent: "yellow",
        },
      ];

  const latest = latestRes.data || [];
  const visibleModules = ALL_MODULES.filter((m) => m.roles.includes(profile.role));

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Dashboard</h1>
          <p className={styles.pageSub}>
            {isEditor
              ? `Selamat datang, ${profile.username} (${profile.division || "Editor"}).`
              : "Kelola konten website BEM KM SV UGM dari satu tempat."}
          </p>
        </div>
      </header>

      <div
        className={styles.statGrid}
        style={isEditor ? { gridTemplateColumns: "repeat(3, 1fr)" } : undefined}
      >
        {statCards.map(({ label, value, sub, href, accent }) => (
          <Link key={label} href={href} className={`${styles.statCard} ${styles[`accent_${accent}`]}`}>
            <div className={styles.statTop}>
              <span className={styles.statValue}>{value}</span>
              <span className={`${styles.statDot} ${styles[`dot_${accent}`]}`} aria-hidden="true" />
            </div>
            <span className={styles.statLabel}>{label}</span>
            <span className={styles.statSub}>{sub}</span>
          </Link>
        ))}
      </div>

      <div className={styles.mainGrid}>
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <div>
              <h2 className={styles.cardTitle}>
                {isEditor ? "Artikel Saya Terbaru" : "Artikel Terbaru"}
              </h2>
              <p className={styles.cardSub}>
                {isEditor ? "6 artikel terakhir yang Anda buat" : "6 artikel terakhir yang ditambahkan"}
              </p>
            </div>
            <Link
              href="/admin/vokasipedia"
              className={styles.cardLink}
              style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
            >
              <span>Lihat semua</span>
              <ArrowRightIcon size={14} aria-hidden="true" />
            </Link>
          </div>

          {latest.length === 0 ? (
            <div className={styles.emptyState}>
              <DocumentTextIcon size={40} className={styles.emptyIcon} aria-hidden="true" />
              <p className={styles.emptyText}>Belum ada artikel.</p>
              <Link href="/admin/vokasipedia" className={styles.emptyAction}>
                Tambah artikel pertama
              </Link>
            </div>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Judul</th>
                    <th>Divisi</th>
                    <th>Status</th>
                    <th>Tanggal</th>
                  </tr>
                </thead>
                <tbody>
                  {latest.map((a) => (
                    <tr key={a.id}>
                      <td className={styles.tdTitle}>{a.title}</td>
                      <td>{a.division || "—"}</td>
                      <td>
                        <span className={a.published ? styles.badgePub : styles.badgeDraft}>
                          {a.published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className={styles.tdDate}>{formatDate(a.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside className={styles.sidePanel}>
          <section className={styles.card}>
            <div className={styles.cardHead}>
              <h2 className={styles.cardTitle}>Modul Konten</h2>
            </div>
            <div className={styles.moduleList}>
              {visibleModules.map(({ href, label, desc, Icon }) => (
                <Link key={href} href={href} className={styles.moduleItem}>
                  <span className={styles.moduleIcon} style={{ color: "var(--primary-400)" }}>
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <div className={styles.moduleText}>
                    <span className={styles.moduleLabel}>{label}</span>
                    <span className={styles.moduleDesc}>{desc}</span>
                  </div>
                  <AltArrowRightIcon size={16} className={styles.moduleArrow} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
