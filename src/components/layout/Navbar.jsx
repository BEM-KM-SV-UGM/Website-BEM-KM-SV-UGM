"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import MobileMenu from "@/components/layout/MobileMenu";
import ContactConfirmModal from "@/components/shared/ContactConfirmModal";
import Button from "@/components/ui/Button";
import { navigation } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import styles from "./Navbar.module.css";
import { ChatSquareCallIcon } from "@solar-icons/react/bold-duotone/chat-square-call";

function isActive(pathname, item) {
  const path = pathname || "/";
  if (item.href === "/") {
    return path === "/" || path === "/index";
  }
  if (item.children?.some((sub) => path === sub.href || path.startsWith(`${sub.href}/`))) {
    return true;
  }
  return path === item.href || path.startsWith(`${item.href}/`);
}

export default function Navbar({ siteSettings }) {
  const pathname = usePathname();
  const [contactModalOpen, setContactModalOpen] = useState(false);

  const contactName = siteSettings?.contactName;
  const contactDivision = siteSettings?.contactDivision;
  const whatsappUrl = siteSettings?.whatsappUrl || siteConfig.whatsappUrl;

  return (
    <>
      <header className={styles.header}>
        <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.brand} aria-label="Beranda Badan Eksekutif Mahasiswa">
          <Image
            src="/icons/Logo.webp"
            alt="Logo BEM KM SV UGM"
            width={44}
            height={44}
            className={styles.logoImage}
            priority
          />
          <div className={styles.brandText}>
            <span className={styles.brandTitle}>{siteConfig.name}</span>
            <span className={styles.brandSubtitle}>{siteConfig.subtitle}</span>
          </div>
        </Link>

        <nav className={styles.nav} aria-label="Navigasi utama">
          {navigation.map((item) => {
            const active = isActive(pathname, item);

            if (item.children?.length) {
              return (
                <div key={item.href} className={styles.dropdownGroup}>
                  <Link
                    href={item.href}
                    className={`${active ? styles.active : styles.link} ${styles.dropdownTrigger}`}
                    aria-haspopup="true"
                  >
                    <span>{item.label}</span>
                    <svg
                      className={styles.chevron}
                      width="12"
                      height="8"
                      viewBox="0 0 12 8"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M1 1.5L6 6.5L11 1.5"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </Link>

                  <div className={styles.dropdownMenuWrap}>
                    <ul className={styles.dropdownMenu} role="menu" aria-label={item.label}>
                      {item.children.map((sub) => {
                        const subActive = pathname === sub.href || pathname.startsWith(`${sub.href}/`);
                        return (
                          <li key={sub.href} role="none">
                            <Link
                              href={sub.href}
                              role="menuitem"
                              className={`${styles.dropdownItem} ${subActive ? styles.dropdownItemActive : ""}`}
                            >
                              {sub.label}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? styles.active : styles.link}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

          <div className={styles.actions}>
            <Button
              type="button"
              icon={<ChatSquareCallIcon size={24} />}
              className={styles.narahubungBtn}
              onClick={() => setContactModalOpen(true)}
            >
              Narahubung
            </Button>
            <MobileMenu onOpenContact={() => setContactModalOpen(true)} />
          </div>
        </div>
      </header>

      <ContactConfirmModal
        open={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        contacts={siteSettings?.contacts}
        contactName={contactName}
        contactDivision={contactDivision}
        whatsappUrl={whatsappUrl}
      />
    </>
  );
}
