"use client";

import { useState, useTransition } from "react";
import { DangerTriangleIcon } from "@solar-icons/react/line-duotone/danger-triangle";
import { CheckCircleIcon } from "@solar-icons/react/line-duotone/check-circle";
import { updateUsername, updatePassword } from "./actions";
import { formatTitleCaseName } from "@/lib/utils/format";
import styles from "../faq/faq.module.css";

const ROLE_LABELS = {
  super_admin: "Super Admin",
  admin: "Admin",
  editor: "Editor",
};

export default function ProfilManager({ profile, isSuperAdmin }) {
  const [username, setUsername] = useState(profile?.username || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState("success");
  const [isPending, startTransition] = useTransition();

  const handleUsernameSubmit = (formData) => {
    setMsg("");
    startTransition(async () => {
      const res = await updateUsername(formData);
      setMsgType(res?.error ? "error" : "success");
      setMsg(res?.error || res?.message || "");
      if (res?.username) setUsername(res.username);
    });
  };

  const handlePasswordSubmit = (formData) => {
    setMsg("");
    startTransition(async () => {
      const res = await updatePassword(formData);
      if (res?.error) {
        setMsgType("error");
        setMsg(res.error);
      } else {
        setMsgType("success");
        setMsg(res?.message || "Password berhasil diperbarui.");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    });
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Profil Saya</h1>
          <p className={styles.sub}>
            Kelola username penyunting (huruf kapital di awal setiap kata) dan password akun Anda.
          </p>
        </div>
      </div>

      {msg && (
        <p
          className={msgType === "success" ? styles.successBanner : styles.errorBanner}
          role="alert"
        >
          {msgType === "success" ? (
            <CheckCircleIcon size={18} aria-hidden="true" />
          ) : (
            <DangerTriangleIcon size={18} aria-hidden="true" />
          )}
          <span>{msg}</span>
        </p>
      )}

      {/* ── Ringkasan Akun (tanpa foto profil) ── */}
      <div className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>Informasi Akun</h2>
          <span className={styles.badgePub}>{ROLE_LABELS[profile?.role] || profile?.role}</span>
        </div>
        <div className={styles.formBody}>
          <div className={styles.grid2}>
            <div>
              <p style={{ margin: "0 0 4px", fontSize: "var(--text-b4)", color: "var(--neutral-800)" }}>
                Email
              </p>
              <p style={{ margin: 0, fontSize: "var(--text-b2)", fontWeight: 600, color: "var(--neutral-1000)" }}>
                {profile?.email}
              </p>
            </div>
            <div>
              <p style={{ margin: "0 0 4px", fontSize: "var(--text-b4)", color: "var(--neutral-800)" }}>
                Username / Penyunting Saat Ini
              </p>
              <p style={{ margin: 0, fontSize: "var(--text-b2)", fontWeight: 700, color: "var(--primary-400)" }}>
                {profile?.username}
              </p>
            </div>
          </div>

          {profile?.role === "editor" && (
            <div>
              <p style={{ margin: "0 0 4px", fontSize: "var(--text-b4)", color: "var(--neutral-800)" }}>
                Biro / Kementerian
              </p>
              <p style={{ margin: 0, fontSize: "var(--text-b2)", fontWeight: 600, color: "var(--neutral-1000)" }}>
                {profile?.division || "Belum ditetapkan"}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── Form Ganti Username ── */}
      <div className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>Ubah Username</h2>
        </div>
        <form action={handleUsernameSubmit}>
          <div className={styles.formBody}>
            <label className={styles.label}>
              <span className={styles.required}>Username / Nama Penyunting (Kapital di Awal Kata)</span>
              <input
                className={styles.input}
                type="text"
                name="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onBlur={() => setUsername((v) => formatTitleCaseName(v))}
                placeholder="Contoh: Ahmad Rizwan Hamka"
                required
              />
            </label>
            <p style={{ margin: 0, fontSize: "var(--text-b4)", color: "var(--neutral-800)" }}>
              Otomatis diformat dengan huruf kapital di awal setiap kata (mis. <strong>Ahmad Rizwan Hamka</strong>). Dipakai sebagai nama penyunting di Vokasipedia
              {!isSuperAdmin ? " dan dapat digunakan untuk login menggantikan email." : "."}
            </p>
          </div>
          <div className={styles.formFooter}>
            <span />
            <button type="submit" className={styles.btnPrimary} disabled={isPending}>
              {isPending ? "Menyimpan..." : "Simpan Username"}
            </button>
          </div>
        </form>
      </div>

      {/* ── Form Ganti Password ── */}
      <div className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>Ubah Password</h2>
        </div>

        <form action={handlePasswordSubmit}>
          <div className={styles.formBody}>
            <label className={styles.label}>
              <span className={styles.required}>Password Saat Ini</span>
              <input
                className={styles.input}
                type="password"
                name="current_password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="Masukkan password saat ini"
                required
              />
            </label>

            <div className={styles.grid2}>
              <label className={styles.label}>
                <span className={styles.required}>Password Baru</span>
                <input
                  className={styles.input}
                  type="password"
                  name="new_password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={10}
                  placeholder="Minimal 10 karakter (huruf & angka)"
                  required
                />
              </label>

              <label className={styles.label}>
                <span className={styles.required}>Konfirmasi Password Baru</span>
                <input
                  className={styles.input}
                  type="password"
                  name="confirm_password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={10}
                  placeholder="Ulangi password baru"
                  required
                />
              </label>
            </div>
          </div>
          <div className={styles.formFooter}>
            <span />
            <button type="submit" className={styles.btnPrimary} disabled={isPending}>
              {isPending ? "Menyimpan..." : "Simpan Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
