import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { DocumentTextIcon } from "@solar-icons/react/line-duotone/document-text";
import { UserIdIcon } from "@solar-icons/react/line-duotone/user-id";
import { LayersIcon } from "@solar-icons/react/line-duotone/layers";
import { GalleryIcon } from "@solar-icons/react/line-duotone/gallery";
import { ChatRoundQuestionMarkIcon } from "@solar-icons/react/line-duotone/chat-round-question-mark";
import { GraphUpIcon } from "@solar-icons/react/line-duotone/graph-up";
import { PieChart2Icon } from "@solar-icons/react/line-duotone/pie-chart-2";
import { GlobalIcon } from "@solar-icons/react/line-duotone/global";
import { ShieldCheckIcon } from "@solar-icons/react/line-duotone/shield-check";
import { CheckCircleIcon } from "@solar-icons/react/line-duotone/check-circle";
import { ArrowRightIcon } from "@solar-icons/react/line-duotone/arrow-right";
import { ArrowRightUpIcon } from "@solar-icons/react/line-duotone/arrow-right-up";
import { CalendarIcon } from "@solar-icons/react/line-duotone/calendar";
import { DEFAULT_ADUAN_LINKS } from "@/features/aduan-vokasi/services/aduan.service";
import styles from "./admin-page.module.css";

export const dynamic = "force-dynamic";

export const metadata = { title: "Dashboard Admin | BEM KM SV UGM" };

function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function buildMonthlySeries(articles) {
  const now = new Date();
  const buckets = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("id-ID", { month: "short" });
    buckets.push({ key, label, published: 0, draft: 0, total: 0 });
  }
  const map = new Map(buckets.map((b) => [b.key, b]));
  for (const a of articles) {
    const raw = a.published_at || a.created_at;
    if (!raw) continue;
    const d = new Date(raw);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const bucket = map.get(key);
    if (!bucket) continue;
    bucket.total += 1;
    if (a.published) bucket.published += 1;
    else bucket.draft += 1;
  }
  return buckets;
}

function buildTopDivisions(articles, limit = 5) {
  const counts = new Map();
  for (const a of articles) {
    const divs =
      Array.isArray(a.divisions) && a.divisions.length > 0
        ? a.divisions
        : a.division
          ? [a.division]
          : [];
    for (const d of divs) {
      counts.set(d, (counts.get(d) || 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name, count]) => ({ name, count }));
}

export default async function AdminDashboardPage() {
  const { user, profile } = await requireAdmin(["super_admin", "admin", "editor"]);
  const isEditor = profile.role === "editor";
  const supabase = await createClient();

  let articlesQuery = supabase
    .from("articles")
    .select("id, title, division, divisions, published, created_at, published_at")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (isEditor) {
    articlesQuery = articlesQuery.eq("created_by", user.id);
  }

  const [articlesRes, faqsRes, cabinetsRes, galleryRes, aduanRes, settingsRes] =
    await Promise.all([
      articlesQuery,
      isEditor
        ? Promise.resolve({ count: 0 })
        : supabase.from("faqs").select("id", { count: "exact", head: true }),
      isEditor
        ? Promise.resolve({ data: [] })
        : supabase
            .from("cabinets")
            .select("id, name, year, active, published")
            .is("deleted_at", null),
      isEditor
        ? Promise.resolve({ count: 0 })
        : supabase
            .from("gallery_items")
            .select("id", { count: "exact", head: true })
            .is("deleted_at", null),
      isEditor
        ? Promise.resolve({ data: [] })
        : supabase.from("aduan_links").select("*"),
      isEditor
        ? Promise.resolve({ data: null })
        : supabase.from("site_settings").select("contact_name, whatsapp_url, email").eq("id", 1).maybeSingle(),
    ]);

  const articles = articlesRes.data || [];
  const totalArticles = articles.length;
  const pubArticles = articles.filter((a) => a.published).length;
  const draftArticles = totalArticles - pubArticles;
  const publishRate = totalArticles > 0 ? Math.round((pubArticles / totalArticles) * 100) : 0;

  const latest = articles.slice(0, 6);
  const monthlySeries = buildMonthlySeries(articles);
  const maxMonthly = Math.max(1, ...monthlySeries.map((m) => m.total));
  const topDivisions = buildTopDivisions(articles, 5);
  const maxDivisionCount = Math.max(1, ...topDivisions.map((d) => d.count));

  const cabinets = cabinetsRes.data || [];
  const activeCabinet = cabinets.find((c) => c.active);
  const publishedCabinets = cabinets.filter((c) => c.published).length;

  const rawAduanLinks = aduanRes.data || [];
  const aduanLinks = (rawAduanLinks.length > 0 ? rawAduanLinks : DEFAULT_ADUAN_LINKS)
    .map((item, idx) => ({
      ...item,
      sort_order: Number.isFinite(Number(item.sort_order)) ? Number(item.sort_order) : idx + 1,
      active: item.active !== false,
    }))
    .sort((a, b) => a.sort_order - b.sort_order || (a.id ?? 0) - (b.id ?? 0));

  const totalServicesCount = aduanLinks.length;
  const activeServicesCount = aduanLinks.filter(
    (l) => l.active && Boolean(l.form_url?.trim())
  ).length;

  const settingsReady = Boolean(
    settingsRes.data?.contact_name && settingsRes.data?.whatsapp_url && settingsRes.data?.email
  );
  const sitemapTotalUrls = 8 + pubArticles + publishedCabinets;

  const todayLabel = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const statCards = isEditor
    ? [
        {
          label: "Total Artikel Saya",
          value: totalArticles,
          meta: `${publishRate}% terpublikasi`,
          href: "/admin/vokasipedia",
          tone: "primary",
          Icon: DocumentTextIcon,
        },
        {
          label: "Artikel Tayang",
          value: pubArticles,
          meta: "Aktif di Vokasipedia",
          href: "/admin/vokasipedia",
          tone: "green",
          Icon: CheckCircleIcon,
        },
        {
          label: "Draft Tersimpan",
          value: draftArticles,
          meta: "Menunggu publikasi",
          href: "/admin/vokasipedia",
          tone: "yellow",
          Icon: LayersIcon,
        },
      ]
    : [
        {
          label: "Artikel Vokasipedia",
          value: totalArticles,
          meta: `${pubArticles} tayang · ${draftArticles} draft`,
          href: "/admin/vokasipedia",
          tone: "primary",
          Icon: DocumentTextIcon,
        },
        {
          label: "Layanan Aduan Aktif",
          value: `${activeServicesCount}/${totalServicesCount}`,
          meta:
            totalServicesCount > 0 && activeServicesCount === totalServicesCount
              ? "Semua formulir aktif"
              : "Perlu tautan formulir",
          href: "/admin/aduan",
          tone:
            totalServicesCount > 0 && activeServicesCount === totalServicesCount
              ? "green"
              : "yellow",
          Icon: UserIdIcon,
        },
        {
          label: "Media Galeri",
          value: galleryRes.count ?? 0,
          meta: `${cabinets.length} kabinet terdaftar`,
          href: "/admin/galeri",
          tone: "secondary",
          Icon: GalleryIcon,
        },
        {
          label: "Item FAQ",
          value: faqsRes.count ?? 0,
          meta: "Pusat bantuan publik",
          href: "/admin/faq",
          tone: "primary",
          Icon: ChatRoundQuestionMarkIcon,
        },
      ];

  return (
    <div className={styles.page}>
      {/* ── Top Header ── */}
      <header className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Dashboard</h1>
          <p className={styles.pageSub}>
            <CalendarIcon size={15} className={styles.subIcon} aria-hidden="true" />
            <span>
              {todayLabel} ·{" "}
              {isEditor
                ? `${profile.username} (${profile.division || "Editor"})`
                : `Ringkasan operasional website BEM KM SV UGM`}
            </span>
          </p>
        </div>

        <div className={styles.headerActions}>
          <Link href="/" target="_blank" rel="noopener noreferrer" className={styles.btnGhost}>
            <span>Lihat Website</span>
            <ArrowRightUpIcon size={16} aria-hidden="true" />
          </Link>
          <Link href="/admin/vokasipedia" className={styles.btnPrimary}>
            <DocumentTextIcon size={16} aria-hidden="true" />
            <span>Kelola Artikel</span>
          </Link>
        </div>
      </header>

      {/* ── KPI Stat Grid ── */}
      <div className={`${styles.statGrid} ${isEditor ? styles.statGrid3 : ""}`}>
        {statCards.map(({ label, value, meta, href, tone, Icon }) => (
          <Link key={label} href={href} className={styles.statCard}>
            <div className={styles.statTop}>
              <span className={`${styles.statIconWrap} ${styles[`tone_${tone}`]}`}>
                <Icon size={20} aria-hidden="true" />
              </span>
              <ArrowRightUpIcon size={16} className={styles.statArrow} aria-hidden="true" />
            </div>
            <div className={styles.statValue}>{value}</div>
            <div className={styles.statLabel}>{label}</div>
            <div className={styles.statMeta}>{meta}</div>
          </Link>
        ))}
      </div>

      {/* ── Analytics & Distribution Row ── */}
      <div className={styles.analyticsGrid}>
        {/* Chart 6 Bulan Publikasi */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <div className={styles.cardTitleGroup}>
              <span className={`${styles.headIcon} ${styles.tone_primary}`}>
                <GraphUpIcon size={18} aria-hidden="true" />
              </span>
              <div>
                <h2 className={styles.cardTitle}>Aktivitas Publikasi (6 Bulan)</h2>
                <p className={styles.cardSub}>Perbandingan artikel tayang dan draft per bulan</p>
              </div>
            </div>
            <div className={styles.chartLegend}>
              <span className={styles.legendItem}>
                <span className={`${styles.legendDot} ${styles.legendPub}`} />
                Published
              </span>
              <span className={styles.legendItem}>
                <span className={`${styles.legendDot} ${styles.legendDraft}`} />
                Draft
              </span>
            </div>
          </div>

          <div className={styles.cardBody}>
            <div className={styles.chartWrap}>
              <svg
                viewBox="0 0 540 190"
                className={styles.chartSvg}
                role="img"
                aria-label="Grafik aktivitas publikasi artikel 6 bulan terakhir"
              >
                {[0, 0.5, 1].map((ratio, idx) => {
                  const y = 148 - ratio * 116;
                  return (
                    <line
                      key={idx}
                      x1="24"
                      y1={y}
                      x2="516"
                      y2={y}
                      stroke="var(--neutral-500)"
                      strokeDasharray={ratio === 0 ? undefined : "4 4"}
                      strokeWidth="1"
                    />
                  );
                })}

                {monthlySeries.map((m, idx) => {
                  const slotWidth = 492 / monthlySeries.length;
                  const cx = 24 + slotWidth * idx + slotWidth / 2;
                  const barW = 28;
                  const totalH = (m.total / maxMonthly) * 110;
                  const pubH = m.total > 0 ? (m.published / m.total) * totalH : 0;
                  const draftH = totalH - pubH;
                  const baseY = 148;

                  return (
                    <g key={m.key}>
                      {m.total === 0 ? (
                        <rect
                          x={cx - barW / 2}
                          y={baseY - 4}
                          width={barW}
                          height={4}
                          rx="2"
                          fill="var(--neutral-500)"
                        />
                      ) : (
                        <>
                          {draftH > 0 && (
                            <rect
                              x={cx - barW / 2}
                              y={baseY - totalH}
                              width={barW}
                              height={draftH}
                              rx="5"
                              fill="var(--neutral-700)"
                            />
                          )}
                          {pubH > 0 && (
                            <rect
                              x={cx - barW / 2}
                              y={baseY - pubH}
                              width={barW}
                              height={pubH}
                              rx="5"
                              fill="var(--primary-400)"
                            />
                          )}
                          <text
                            x={cx}
                            y={baseY - totalH - 7}
                            textAnchor="middle"
                            fontSize="11"
                            fontWeight="700"
                            fill="var(--neutral-1000)"
                          >
                            {m.total}
                          </text>
                        </>
                      )}
                      <text
                        x={cx}
                        y="172"
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="600"
                        fill="var(--neutral-800)"
                      >
                        {m.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </section>

        {/* Distribusi Biro / Kementerian */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <div className={styles.cardTitleGroup}>
              <span className={`${styles.headIcon} ${styles.tone_secondary}`}>
                <PieChart2Icon size={18} aria-hidden="true" />
              </span>
              <div>
                <h2 className={styles.cardTitle}>Kontribusi Divisi</h2>
                <p className={styles.cardSub}>Top 5 Biro / Kementerian pada artikel</p>
              </div>
            </div>
          </div>

          <div className={styles.cardBody}>
            {topDivisions.length === 0 ? (
              <p className={styles.emptyInline}>Belum ada data kontribusi divisi.</p>
            ) : (
              <div className={styles.barList}>
                {topDivisions.map((d) => {
                  const widthPct = Math.max(8, Math.round((d.count / maxDivisionCount) * 100));
                  return (
                    <div key={d.name} className={styles.barItem}>
                      <div className={styles.barMeta}>
                        <span className={styles.barName}>{d.name}</span>
                        <span className={styles.barCount}>{d.count}</span>
                      </div>
                      <div className={styles.barTrack}>
                        <div className={styles.barFill} style={{ width: `${widthPct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* ── Service Health & Google SEO Row (Admin & Superadmin) ── */}
      {!isEditor && (
        <div className={styles.opsGrid}>
          {/* Status Layanan Website */}
          <section className={styles.card}>
            <div className={styles.cardHead}>
              <div className={styles.cardTitleGroup}>
                <span className={`${styles.headIcon} ${styles.tone_green}`}>
                  <ShieldCheckIcon size={18} aria-hidden="true" />
                </span>
                <div>
                  <h2 className={styles.cardTitle}>Status Layanan & Konfigurasi</h2>
                  <p className={styles.cardSub}>Kesiapan kanal publik yang tampil ke mahasiswa</p>
                </div>
              </div>
            </div>

            <div className={styles.cardBody}>
              <div className={styles.statusGrid}>
                {aduanLinks.map((item, idx) => {
                  const isReady = item.active && Boolean(item.form_url?.trim());
                  return (
                    <Link key={item.id || item.type || idx} href="/admin/aduan" className={styles.statusTile}>
                      <div>
                        <div className={styles.statusName}>{item.title}</div>
                        <div className={styles.statusHint}>
                          {!item.active ? "Disembunyikan (Nonaktif)" : "Halaman Aduan Vokasi"}
                        </div>
                      </div>
                      <span className={isReady ? styles.pillOk : styles.pillWarn}>
                        {isReady ? "Aktif" : item.active ? "Belum diisi" : "Nonaktif"}
                      </span>
                    </Link>
                  );
                })}

                <Link href="/admin/kontak" className={styles.statusTile}>
                  <div>
                    <div className={styles.statusName}>Narahubung & Medsos</div>
                    <div className={styles.statusHint}>WhatsApp, email, & sosial</div>
                  </div>
                  <span className={settingsReady ? styles.pillOk : styles.pillWarn}>
                    {settingsReady ? "Tersinkron" : "Default"}
                  </span>
                </Link>

                <Link href="/admin/kabinet" className={styles.statusTile}>
                  <div>
                    <div className={styles.statusName}>Kabinet Aktif</div>
                    <div className={styles.statusHint}>
                      {activeCabinet ? `${activeCabinet.name} (${activeCabinet.year})` : "Belum ada kabinet aktif"}
                    </div>
                  </div>
                  <span className={activeCabinet ? styles.pillOk : styles.pillWarn}>
                    {activeCabinet ? "Aktif" : "Kosong"}
                  </span>
                </Link>
              </div>
            </div>
          </section>

          {/* Google Search & Analytics */}
          <section className={styles.card}>
            <div className={styles.cardHead}>
              <div className={styles.cardTitleGroup}>
                <span className={`${styles.headIcon} ${styles.tone_primary}`}>
                  <GlobalIcon size={18} aria-hidden="true" />
                </span>
                <div>
                  <h2 className={styles.cardTitle}>Google Search & Analitik</h2>
                  <p className={styles.cardSub}>Indeksasi www.bemkmsvugm.com dan tautan pantau trafik</p>
                </div>
              </div>
            </div>

            <div className={styles.cardBody}>
              <div className={styles.seoMetrics}>
                <div className={styles.seoMetricBox}>
                  <span className={styles.seoMetricVal}>{sitemapTotalUrls}</span>
                  <span className={styles.seoMetricLabel}>URL di Sitemap</span>
                </div>
                <div className={styles.seoMetricBox}>
                  <span className={styles.seoMetricVal}>{pubArticles}</span>
                  <span className={styles.seoMetricLabel}>Artikel Terindeks</span>
                </div>
                <div className={styles.seoMetricBox}>
                  <span className={styles.seoMetricVal}>Auto</span>
                  <span className={styles.seoMetricLabel}>Sync Sitemap</span>
                </div>
              </div>

              <div className={styles.extLinks}>
                <a
                  href="https://search.google.com/search-console"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.extLinkBtn}
                >
                  <span>Buka Google Search Console</span>
                  <ArrowRightUpIcon size={16} aria-hidden="true" />
                </a>
                <a
                  href="https://analytics.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.extLinkBtn}
                >
                  <span>Buka Google Analytics</span>
                  <ArrowRightUpIcon size={16} aria-hidden="true" />
                </a>
                <Link
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.extLinkBtn}
                >
                  <span>Periksa Sitemap XML Live</span>
                  <ArrowRightUpIcon size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ── Latest Articles Table ── */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <div>
            <h2 className={styles.cardTitle}>
              {isEditor ? "Artikel Saya Terbaru" : "Publikasi Terbaru"}
            </h2>
            <p className={styles.cardSub}>
              {isEditor ? "6 artikel terakhir yang Anda buat" : "6 artikel Vokasipedia terakhir"}
            </p>
          </div>
          <Link href="/admin/vokasipedia" className={styles.cardLink}>
            <span>Kelola semua</span>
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
                  <th>Biro / Kementerian</th>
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
    </div>
  );
}
