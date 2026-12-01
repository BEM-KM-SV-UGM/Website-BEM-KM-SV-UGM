"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Home2Icon } from "@solar-icons/react/line-duotone/home-2";
import { ChatRoundQuestionMarkIcon } from "@solar-icons/react/line-duotone/chat-round-question-mark";
import { DocumentTextIcon } from "@solar-icons/react/line-duotone/document-text";
import { ExitIcon } from "@solar-icons/react/line-duotone/exit";
import { GalleryIcon } from "@solar-icons/react/line-duotone/gallery";
import { UserIdIcon } from "@solar-icons/react/line-duotone/user-id";
import { LayersIcon } from "@solar-icons/react/line-duotone/layers";
import { UserIcon } from "@solar-icons/react/line-duotone/user";
import { ShieldUserIcon } from "@solar-icons/react/line-duotone/shield-user";
import { UserCircleIcon } from "@solar-icons/react/line-duotone/user-circle";
import { SettingsIcon } from "@solar-icons/react/line-duotone/settings";
import { Book2Icon } from "@solar-icons/react/line-duotone/book-2";
import { logout } from "@/app/admin/login/actions";
import styles from "./AdminSidebar.module.css";

const ROLE_LABELS = {
  super_admin: "Super Admin",
  admin: "Admin",
  editor: "Editor",
};

const NAV_GROUPS = [
  {
    id: "utama",
    label: "Utama",
    items: [
      { href: "/admin", label: "Dashboard", Icon: Home2Icon, exact: true, roles: ["super_admin", "admin", "editor"] },
    ],
  },
  {
    id: "konten",
    label: "Konten & Layanan",
    items: [
      { href: "/admin/vokasipedia", label: "Vokasipedia", Icon: DocumentTextIcon, roles: ["super_admin", "admin", "editor"] },
      { href: "/admin/galeri", label: "Galeri", Icon: GalleryIcon, roles: ["super_admin", "admin"] },
      { href: "/admin/kabinet", label: "Kabinet", Icon: LayersIcon, roles: ["super_admin", "admin"] },
      { href: "/admin/univokasi", label: "Uni Vokasi", Icon: UserIcon, roles: ["super_admin", "admin"] },
      { href: "/admin/aduan", label: "Aduan Vokasi", Icon: UserIdIcon, roles: ["super_admin", "admin"] },
      { href: "/admin/faq", label: "FAQ", Icon: ChatRoundQuestionMarkIcon, roles: ["super_admin", "admin"] },
    ],
  },
  {
    id: "pengaturan",
    label: "Pengaturan & Akun",
    items: [
      { href: "/admin/kontak", label: "Kontak & Medsos", Icon: SettingsIcon, roles: ["super_admin", "admin"] },
      { href: "/admin/dokumentasi", label: "Dokumentasi", Icon: Book2Icon, roles: ["super_admin", "admin"] },
      {
        href: "/admin/pengguna",
        labelByRole: { super_admin: "Kelola Pengguna", admin: "Daftar Editor" },
        Icon: ShieldUserIcon,
        roles: ["super_admin", "admin"],
      },
      { href: "/admin/profil", label: "Profil Saya", Icon: UserCircleIcon, roles: ["super_admin", "admin", "editor"] },
    ],
  },
];

export default function AdminSidebar({ profile }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Drawer (mobile) otomatis tertutup saat pindah halaman.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Escape menutup drawer & body tidak ikut ter-scroll saat drawer terbuka.
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (pathname === "/admin/login") return null;

  const role = profile?.role || "editor";
  const visibleGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => item.roles.includes(role)),
  })).filter((group) => group.items.length > 0);

  return (
    <>
      {/* Top bar khusus mobile/tablet */}
      <header className={styles.mobileBar}>
        <button
          type="button"
          className={styles.menuBtn}
          aria-label={open ? "Tutup menu admin" : "Buka menu admin"}
          aria-expanded={open}
          aria-controls="admin-sidebar"
          onClick={() => setOpen((previous) => !previous)}
        >
          <span className={`${styles.burger} ${open ? styles.burgerOpen : ""}`} aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>
        <Link href="/admin" className={styles.mobileBrand}>
          <Image src="/icons/Logo.webp" alt="Logo BEM KM SV UGM" width={28} height={28} />
          <span className={styles.mobileBrandText}>Admin Panel</span>
        </Link>
      </header>

      {open && (
        <div className={styles.backdrop} onClick={() => setOpen(false)} aria-hidden="true" />
      )}

    <aside id="admin-sidebar" className={`${styles.sidebar} ${open ? styles.sidebarOpen : ""}`}>
      <div className={styles.brand}>
        <Image src="/icons/Logo.webp" alt="Logo BEM KM SV UGM" width={36} height={36} />
        <div className={styles.brandText}>
          <span className={styles.brandTitle}>BEM KM SV</span>
          <span className={styles.brandSub}>Admin Panel</span>
        </div>
      </div>

      <nav className={styles.nav} aria-label="Navigasi admin">
        {visibleGroups.map((group) => (
          <div key={group.id} className={styles.navGroup}>
            <p className={styles.navSection}>{group.label}</p>
            {group.items.map(({ href, label, labelByRole, Icon, exact }) => {
              const active = exact ? pathname === href : pathname.startsWith(href);
              const itemLabel = labelByRole?.[role] || label;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`${styles.link} ${active ? styles.active : ""}`}
                >
                  <Icon size={18} className={styles.icon} aria-hidden="true" />
                  <span>{itemLabel}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className={styles.sidebarFooter}>
        {profile && (
          <Link href="/admin/profil" className={styles.userCard}>
            <span className={styles.userName}>{profile.username}</span>
            <span className={styles.userMeta}>
              {ROLE_LABELS[role] || role}
              {role === "editor" && profile.division ? ` · ${profile.division}` : ""}
            </span>
          </Link>
        )}
        <form action={logout} className={styles.logout}>
          <button type="submit" className={styles.logoutBtn}>
            <ExitIcon size={18} aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </form>
      </div>
    </aside>
    </>
  );
}
