"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DatabaseIcon } from "@solar-icons/react/line-duotone/database";
import { ScreenShareIcon } from "@solar-icons/react/line-duotone/screen-share";
import styles from "./DatabaseErdWindow.module.css";

const BASE_CANVAS_W = 1380;
const BASE_CANVAS_H = 820;
const NODE_W = 240;

const DOMAIN_FILTERS = [
  { id: "all", label: "Semua Tabel" },
  { id: "auth", label: "Auth & Audit" },
  { id: "vokasipedia", label: "Vokasipedia" },
  { id: "kabinet", label: "Kabinet & LPJ" },
  { id: "galeri", label: "Galeri" },
  { id: "faq", label: "FAQ" },
  { id: "standalone", label: "Layanan & Pengaturan" },
];

const ERD_TABLES = [
  {
    id: "auth.users",
    domain: "auth",
    system: true,
    x: 36,
    y: 36,
    rls: "AUTH",
    summary: "Tabel bawaan Supabase Auth yang menyimpan kredensial email & sesi login.",
    adminRoute: "/admin/pengguna",
    columns: [
      { name: "id", type: "uuid", key: "PK" },
      { name: "email", type: "text" },
      { name: "encrypted_password", type: "text" },
      { name: "created_at", type: "timestamptz" },
    ],
  },
  {
    id: "profiles",
    domain: "auth",
    x: 36,
    y: 240,
    rls: "RLS",
    summary: "Role admin (super_admin, admin, editor), username, dan divisi pengurus.",
    adminRoute: "/admin/pengguna",
    columns: [
      { name: "id", type: "uuid", key: "PK" },
      { name: "email", type: "text" },
      { name: "username", type: "text" },
      { name: "role", type: "text" },
      { name: "division", type: "text" },
    ],
  },
  {
    id: "activity_logs",
    domain: "auth",
    x: 36,
    y: 470,
    rls: "RLS",
    summary: "Jejak audit aksi perubahan data oleh pengguna panel admin.",
    adminRoute: "Internal Audit",
    columns: [
      { name: "id", type: "bigserial", key: "PK" },
      { name: "user_id", type: "uuid", key: "FK" },
      { name: "action", type: "text" },
      { name: "table_name", type: "text" },
      { name: "metadata", type: "jsonb" },
    ],
  },
  {
    id: "articles",
    domain: "vokasipedia",
    x: 386,
    y: 36,
    rls: "RLS",
    summary: "Artikel Vokasipedia dengan multi-biro (divisions), pihak terlibat, & dokumentasi.",
    adminRoute: "/admin/vokasipedia",
    columns: [
      { name: "id", type: "serial", key: "PK" },
      { name: "category_id", type: "int", key: "FK" },
      { name: "created_by", type: "uuid", key: "FK" },
      { name: "slug", type: "text" },
      { name: "title", type: "text" },
      { name: "divisions", type: "jsonb" },
      { name: "documentation_photos", type: "jsonb" },
      { name: "published / deleted_at", type: "bool / ts" },
    ],
  },
  {
    id: "article_categories",
    domain: "vokasipedia",
    x: 736,
    y: 95,
    rls: "RLS",
    summary: "Master kategori artikel Vokasipedia (unik berdasarkan name).",
    adminRoute: "/admin/vokasipedia",
    columns: [
      { name: "id", type: "serial", key: "PK" },
      { name: "name", type: "text" },
    ],
  },
  {
    id: "cabinets",
    domain: "kabinet",
    x: 386,
    y: 340,
    rls: "RLS",
    summary: "Profil kabinet tahunan, visi, misi[], video YouTube, dan flag kabinet aktif.",
    adminRoute: "/admin/kabinet",
    columns: [
      { name: "id", type: "serial", key: "PK" },
      { name: "slug", type: "text" },
      { name: "name / year", type: "text / int" },
      { name: "vision / mission", type: "text / text[]" },
      { name: "active / published", type: "boolean" },
    ],
  },
  {
    id: "cabinet_reports",
    domain: "kabinet",
    x: 736,
    y: 350,
    rls: "RLS",
    summary: "Laporan LPJ Tengah Tahun (mid_year) & Akhir Tahun (end_year) per kabinet.",
    adminRoute: "/admin/kabinet",
    columns: [
      { name: "id", type: "serial", key: "PK" },
      { name: "cabinet_id", type: "int", key: "FK" },
      { name: "type", type: "text" },
      { name: "file_url / file_id", type: "text" },
    ],
  },
  {
    id: "gallery_categories",
    domain: "galeri",
    x: 386,
    y: 560,
    rls: "RLS",
    summary: "Master kategori album/filter foto untuk halaman publik /galeri.",
    adminRoute: "/admin/galeri",
    columns: [
      { name: "id", type: "serial", key: "PK" },
      { name: "name", type: "text" },
    ],
  },
  {
    id: "gallery_items",
    domain: "galeri",
    x: 736,
    y: 535,
    rls: "RLS",
    summary: "Item foto galeri (ImageKit WebP atau dari foto dokumentasi Vokasipedia).",
    adminRoute: "/admin/galeri",
    columns: [
      { name: "id", type: "serial", key: "PK" },
      { name: "category_id", type: "int", key: "FK" },
      { name: "name / description", type: "text" },
      { name: "image_url / image_id", type: "text" },
      { name: "deleted_at", type: "timestamptz" },
    ],
  },
  {
    id: "faq_categories",
    domain: "faq",
    x: 1086,
    y: 36,
    rls: "RLS",
    summary: "Kategori pengelompokan pertanyaan FAQ.",
    adminRoute: "/admin/faq",
    columns: [
      { name: "id", type: "serial", key: "PK" },
      { name: "name", type: "text" },
    ],
  },
  {
    id: "faqs",
    domain: "faq",
    x: 1086,
    y: 185,
    rls: "RLS",
    summary: "Daftar pertanyaan & jawaban FAQ publik dengan urutan (order_num).",
    adminRoute: "/admin/faq",
    columns: [
      { name: "id", type: "serial", key: "PK" },
      { name: "category_id", type: "int", key: "FK" },
      { name: "question / answer", type: "text" },
      { name: "order_num / published", type: "int / bool" },
    ],
  },
  {
    id: "aduan_links",
    domain: "standalone",
    x: 1086,
    y: 375,
    rls: "RLS",
    summary: "Layanan Aduan Vokasi modular (urutan, tautan form, & toggle aktif).",
    adminRoute: "/admin/aduan",
    columns: [
      { name: "id", type: "serial", key: "PK" },
      { name: "type / title", type: "text" },
      { name: "form_url", type: "text" },
      { name: "sort_order / active", type: "int / bool" },
    ],
  },
  {
    id: "site_settings",
    domain: "standalone",
    x: 1086,
    y: 550,
    rls: "RLS",
    summary: "Single-row (id=1) kontak Narahubung Utama, Medpart, Email, & Medsos.",
    adminRoute: "/admin/kontak",
    columns: [
      { name: "id (check = 1)", type: "int", key: "PK" },
      { name: "contact_* / medpart_*", type: "text" },
      { name: "email / socials_url", type: "text" },
    ],
  },
];

const UNIVOKASI_TABLE = {
  id: "univokasi_contents",
  domain: "standalone",
  x: 36,
  y: 680,
  rls: "RLS",
  summary: "Konten JSONB terstruktur untuk halaman Uni-Vokasi (KM & BSO).",
  adminRoute: "/admin/univokasi",
  columns: [
    { name: "id", type: "serial", key: "PK" },
    { name: "section (unique)", type: "text" },
    { name: "content", type: "jsonb" },
  ],
};

const ALL_TABLES = [...ERD_TABLES, UNIVOKASI_TABLE];

const ERD_RELATIONS = [
  {
    id: "users-profiles",
    from: "auth.users",
    to: "profiles",
    label: "1 : 1",
    fk: "profiles.id → auth.users.id (CASCADE)",
  },
  {
    id: "profiles-logs",
    from: "profiles",
    to: "activity_logs",
    label: "1 : N",
    fk: "activity_logs.user_id → profiles.id",
  },
  {
    id: "users-articles",
    from: "auth.users",
    to: "articles",
    label: "1 : N",
    fk: "articles.created_by → auth.users.id",
  },
  {
    id: "cat-articles",
    from: "article_categories",
    to: "articles",
    label: "1 : N",
    fk: "articles.category_id → article_categories.id",
  },
  {
    id: "cab-reports",
    from: "cabinets",
    to: "cabinet_reports",
    label: "1 : N",
    fk: "cabinet_reports.cabinet_id → cabinets.id (CASCADE)",
  },
  {
    id: "gcat-gallery",
    from: "gallery_categories",
    to: "gallery_items",
    label: "1 : N",
    fk: "gallery_items.category_id → gallery_categories.id",
  },
  {
    id: "fcat-faqs",
    from: "faq_categories",
    to: "faqs",
    label: "1 : N",
    fk: "faqs.category_id → faq_categories.id",
  },
];

function estimateNodeHeight(table) {
  return 34 + table.columns.length * 25 + 6;
}

function buildConnector(fromTable, toTable) {
  const fh = estimateNodeHeight(fromTable);
  const th = estimateNodeHeight(toTable);

  const fCenterX = fromTable.x + NODE_W / 2;
  const fCenterY = fromTable.y + fh / 2;
  const tCenterX = toTable.x + NODE_W / 2;
  const tCenterY = toTable.y + th / 2;

  const dx = tCenterX - fCenterX;
  const dy = tCenterY - fCenterY;

  let x1;
  let y1;
  let x2;
  let y2;
  let path;

  if (Math.abs(dx) > Math.abs(dy)) {
    // Horizontal connection
    if (dx > 0) {
      x1 = fromTable.x + NODE_W;
      y1 = fCenterY;
      x2 = toTable.x;
      y2 = tCenterY;
    } else {
      x1 = fromTable.x;
      y1 = fCenterY;
      x2 = toTable.x + NODE_W;
      y2 = tCenterY;
    }
    const midX = (x1 + x2) / 2;
    path = `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;
    return { path, lx: midX, ly: (y1 + y2) / 2 };
  }

  // Vertical connection
  if (dy > 0) {
    x1 = fCenterX;
    y1 = fromTable.y + fh;
    x2 = tCenterX;
    y2 = toTable.y;
  } else {
    x1 = fCenterX;
    y1 = fromTable.y;
    x2 = tCenterX;
    y2 = toTable.y + th;
  }
  const midY = (y1 + y2) / 2;
  path = `M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`;
  return { path, lx: (x1 + x2) / 2, ly: midY };
}

function buildDefaultPositions() {
  const map = {};
  for (const t of ALL_TABLES) {
    map[t.id] = { x: t.x, y: t.y };
  }
  return map;
}

export default function DatabaseErdWindow() {
  const viewportRef = useRef(null);
  const [domain, setDomain] = useState("all");
  const [selectedId, setSelectedId] = useState("articles");
  const [zoom, setZoom] = useState(0.85);
  const [fullscreen, setFullscreen] = useState(false);
  const [positions, setPositions] = useState(buildDefaultPositions);
  const [draggingId, setDraggingId] = useState(null);
  const [viewportSize, setViewportSize] = useState({ w: BASE_CANVAS_W, h: BASE_CANVAS_H });

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return undefined;
    const updateSize = () => {
      setViewportSize({ w: el.clientWidth, h: el.clientHeight });
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fullscreen]);

  useEffect(() => {
    if (!fullscreen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [fullscreen]);

  const tableMap = useMemo(() => {
    const m = new Map();
    for (const t of ALL_TABLES) {
      const pos = positions[t.id] || { x: t.x, y: t.y };
      m.set(t.id, { ...t, x: pos.x, y: pos.y });
    }
    return m;
  }, [positions]);

  const { canvasW, canvasH } = useMemo(() => {
    let maxRight = BASE_CANVAS_W;
    let maxBottom = BASE_CANVAS_H;
    for (const t of ALL_TABLES) {
      const pos = positions[t.id] || { x: t.x, y: t.y };
      maxRight = Math.max(maxRight, pos.x + NODE_W + 32);
      maxBottom = Math.max(maxBottom, pos.y + estimateNodeHeight(t) + 32);
    }
    return {
      canvasW: Math.max(maxRight, Math.ceil(viewportSize.w / zoom)),
      canvasH: Math.max(maxBottom, Math.ceil(viewportSize.h / zoom)),
    };
  }, [positions, viewportSize, zoom]);

  const handleNodePointerDown = (event, table) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    event.preventDefault();
    setSelectedId(table.id);
    setDraggingId(table.id);

    const startClientX = event.clientX;
    const startClientY = event.clientY;
    const origin = positions[table.id] || { x: table.x, y: table.y };

    const onPointerMove = (moveEvent) => {
      const dx = (moveEvent.clientX - startClientX) / zoom;
      const dy = (moveEvent.clientY - startClientY) / zoom;
      const nextX = Math.max(12, Math.min(2800, Math.round(origin.x + dx)));
      const nextY = Math.max(12, Math.min(2200, Math.round(origin.y + dy)));

      setPositions((prev) => ({
        ...prev,
        [table.id]: { x: nextX, y: nextY },
      }));
    };

    const onPointerUp = () => {
      setDraggingId(null);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  const relatedIds = useMemo(() => {
    const set = new Set();
    if (!selectedId) return set;
    set.add(selectedId);
    for (const rel of ERD_RELATIONS) {
      if (rel.from === selectedId) set.add(rel.to);
      if (rel.to === selectedId) set.add(rel.from);
    }
    return set;
  }, [selectedId]);

  const selectedTable = tableMap.get(selectedId) || ALL_TABLES[0];
  const selectedRelations = useMemo(
    () => ERD_RELATIONS.filter((r) => r.from === selectedId || r.to === selectedId),
    [selectedId]
  );

  const isTableVisible = (table) => {
    if (domain === "all") return true;
    return table.domain === domain;
  };

  return (
    <>
      {fullscreen && (
        <div
          className={styles.fullscreenBackdrop}
          onClick={() => setFullscreen(false)}
          aria-hidden="true"
        />
      )}

      <div
        className={`${styles.erdWindow} ${fullscreen ? styles.erdWindowFullscreen : ""}`}
        role="region"
        aria-label="Diagram ERD Database Supabase BEM KM SV UGM"
      >
        {/* ── Window Header Bar ── */}
        <div className={styles.windowBar}>
          <div className={styles.windowLeft}>
            <span className={styles.windowDots} aria-hidden="true">
              <span className={styles.dot} />
              <span className={styles.dot} />
              <span className={styles.dot} />
            </span>
            <div className={styles.windowTitleWrap}>
              <DatabaseIcon size={16} aria-hidden="true" />
              <span>schema.sql — Supabase PostgreSQL ERD</span>
              <span className={styles.windowMeta}>· 13 Tabel Publik + auth.users · 7 Relasi FK</span>
            </div>
          </div>

          <div className={styles.windowControls}>
            <div className={styles.zoomGroup} aria-label="Kontrol zoom diagram">
              <button
                type="button"
                className={styles.zoomBtn}
                onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.1).toFixed(2))))}
                disabled={zoom <= 0.65}
                aria-label="Perkecil ERD"
              >
                −
              </button>
              <span className={styles.zoomVal}>{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                className={styles.zoomBtn}
                onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
                disabled={zoom >= 1.25}
                aria-label="Perbesar ERD"
              >
                +
              </button>
            </div>

            <button
              type="button"
              className={styles.toolBtn}
              onClick={() => setZoom(0.85)}
            >
              Reset Zoom
            </button>

            <button
              type="button"
              className={styles.toolBtn}
              onClick={() => setPositions(buildDefaultPositions())}
            >
              Reset Tata Letak
            </button>

            <button
              type="button"
              className={styles.toolBtn}
              onClick={() => setFullscreen((f) => !f)}
            >
              <ScreenShareIcon size={15} aria-hidden="true" />
              <span>{fullscreen ? "Tutup Layar Penuh (Esc)" : "Buka Layar Penuh"}</span>
            </button>
          </div>
        </div>

        {/* ── Filter & Legend Bar ── */}
        <div className={styles.filterBar}>
          <div className={styles.filterTabs} role="tablist" aria-label="Filter modul database">
            {DOMAIN_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={domain === f.id}
                className={`${styles.filterBtn} ${domain === f.id ? styles.filterBtnActive : ""}`}
                onClick={() => setDomain(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className={styles.legend}>
            <span className={styles.legendItem}>
              <span className={styles.keyBadgePk}>PK</span> Primary Key
            </span>
            <span className={styles.legendItem}>
              <span className={styles.keyBadgeFk}>FK</span> Foreign Key
            </span>
          </div>
        </div>

        {/* ── Interactive ERD Dot-Grid Canvas ── */}
        <div ref={viewportRef} className={styles.canvasViewport}>
          <div
            className={styles.canvasInner}
            style={{
              width: `${canvasW}px`,
              height: `${canvasH}px`,
              transform: `scale(${zoom})`,
            }}
          >
            {/* SVG Relationship Lines */}
            <svg
              className={styles.svgLayer}
              width={canvasW}
              height={canvasH}
              aria-hidden="true"
            >
              {ERD_RELATIONS.map((rel) => {
                const fromT = tableMap.get(rel.from);
                const toT = tableMap.get(rel.to);
                if (!fromT || !toT) return null;

                const { path, lx, ly } = buildConnector(fromT, toT);
                const isActive = rel.from === selectedId || rel.to === selectedId;
                const isDim =
                  domain !== "all" &&
                  !isTableVisible(fromT) &&
                  !isTableVisible(toT);

                return (
                  <g key={rel.id}>
                    <path
                      d={path}
                      className={`${styles.relPath} ${isActive ? styles.relPathActive : ""} ${
                        isDim ? styles.relPathDim : ""
                      }`}
                    />
                    <rect
                      x={lx - 20}
                      y={ly - 9}
                      width={40}
                      height={18}
                      rx={4}
                      className={`${styles.relLabelBg} ${isActive ? styles.relLabelBgActive : ""}`}
                      opacity={isDim ? 0.25 : 1}
                    />
                    <text
                      x={lx}
                      y={ly + 3}
                      textAnchor="middle"
                      className={`${styles.relLabelText} ${
                        isActive ? styles.relLabelTextActive : ""
                      }`}
                      opacity={isDim ? 0.25 : 1}
                    >
                      {rel.label}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Entity Table Cards */}
            {ALL_TABLES.map((rawTable) => {
              const table = tableMap.get(rawTable.id) || rawTable;
              const isSelected = table.id === selectedId;
              const isRelated = !isSelected && relatedIds.has(table.id);
              const isDim = domain !== "all" && !isTableVisible(table);
              const isDragging = draggingId === table.id;

              return (
                <div
                  key={table.id}
                  role="button"
                  tabIndex={0}
                  onPointerDown={(e) => handleNodePointerDown(e, table)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedId(table.id);
                    }
                  }}
                  className={`${styles.entityNode} ${
                    isSelected ? styles.entityNodeSelected : ""
                  } ${isRelated ? styles.entityNodeRelated : ""} ${
                    isDim ? styles.entityNodeDim : ""
                  } ${isDragging ? styles.entityNodeDragging : ""}`}
                  style={{
                    left: `${table.x}px`,
                    top: `${table.y}px`,
                    width: `${NODE_W}px`,
                  }}
                >
                  <div
                    className={`${styles.entityHeader} ${
                      table.system ? styles.entityHeaderSystem : ""
                    }`}
                  >
                    <span className={styles.entityName}>{table.id}</span>
                    <span className={styles.rlsTag}>{table.rls}</span>
                  </div>
                  <div className={styles.entityBody}>
                    {table.columns.map((col) => (
                      <div key={col.name} className={styles.colRow}>
                        <span className={styles.colLeft}>
                          {col.key === "PK" && <span className={styles.keyBadgePk}>PK</span>}
                          {col.key === "FK" && <span className={styles.keyBadgeFk}>FK</span>}
                          <span className={styles.colName}>{col.name}</span>
                        </span>
                        <span className={styles.colType}>{col.type}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Bottom Table Inspector Bar ── */}
        <div className={styles.inspectorBar}>
          <div className={styles.inspectorInfo}>
            <div className={styles.inspectorTitle}>
              <span>Tabel Terpilih: {selectedTable.id}</span>
              <span className={styles.inspectorChip}>Admin: {selectedTable.adminRoute}</span>
            </div>
            <p className={styles.inspectorDesc}>{selectedTable.summary}</p>
          </div>

          <div className={styles.inspectorMeta}>
            {selectedRelations.length === 0 ? (
              <span className={styles.inspectorChip}>Tabel mandiri (tanpa Foreign Key)</span>
            ) : (
              selectedRelations.map((r) => (
                <span key={r.id} className={styles.inspectorChip}>
                  {r.fk}
                </span>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}
