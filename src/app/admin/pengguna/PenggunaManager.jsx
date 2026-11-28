"use client";

import { useState, useTransition } from "react";
import { InfoCircleIcon } from "@solar-icons/react/line-duotone/info-circle";
import { DangerTriangleIcon } from "@solar-icons/react/line-duotone/danger-triangle";
import { CheckCircleIcon } from "@solar-icons/react/line-duotone/check-circle";
import { ArrowLeftIcon } from "@solar-icons/react/line-duotone/arrow-left";
import { ShieldUserIcon } from "@solar-icons/react/line-duotone/shield-user";
import {
  assignUser,
  updateUserRole,
  resetUserPassword,
  deleteUser,
} from "./actions";
import { BEM_DIVISIONS } from "@/lib/bemDivisions";
import { formatTitleCaseName } from "@/lib/utils/format";
import styles from "../faq/faq.module.css";
import localStyles from "./pengguna.module.css";

const ROLE_LABELS = {
  super_admin: "Super Admin",
  admin: "Admin",
  editor: "Editor",
};

const ROLE_BADGE_CLASS = {
  super_admin: "roleSuper",
  admin: "roleAdmin",
  editor: "roleEditor",
};

export default function PenggunaManager({ initialUsers = [], isSuperAdmin = false, loadError }) {
  const [roleInput, setRoleInput] = useState("editor");
  const [usernameInput, setUsernameInput] = useState("");
  const [editing, setEditing] = useState(null);
  const [editRole, setEditRole] = useState("editor");
  const [editDivision, setEditDivision] = useState(BEM_DIVISIONS[0]);
  const [msg, setMsg] = useState(loadError || "");
  const [msgType, setMsgType] = useState(loadError ? "error" : "success");
  const [isPending, startTransition] = useTransition();

  const handleAssign = (formData) => {
    setMsg("");
    startTransition(async () => {
      const res = await assignUser(formData);
      if (res?.error) {
        setMsgType("error");
        setMsg(res.error);
      } else {
        setMsgType("success");
        setMsg(res?.message || "Pengguna berhasil ditambahkan.");
        setUsernameInput("");
        setRoleInput("editor");
      }
    });
  };

  const handleUpdateRole = (formData) => {
    setMsg("");
    startTransition(async () => {
      const res = await updateUserRole(formData);
      if (res?.error) {
        setMsgType("error");
        setMsg(res.error);
      } else {
        setMsgType("success");
        setMsg(res?.message || "Role berhasil diperbarui.");
        setEditing(null);
      }
    });
  };

  const startEdit = (user) => {
    setEditing(user);
    setEditRole(user.role);
    setEditDivision(user.division || BEM_DIVISIONS[0]);
    setMsg("");
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>
            {isSuperAdmin ? "Kelola Pengguna & Role" : "Daftar Editor"}
          </h1>
          <p className={styles.sub}>
            {isSuperAdmin
              ? "Assign email untuk Admin atau Editor Vokasipedia."
              : "Daftar akun Editor Vokasipedia beserta Biro / Kementerian masing-masing."}
          </p>
        </div>
      </div>

      {/* ── Banner Informasi Password Default (khusus Superadmin) ── */}
      {isSuperAdmin && (
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "var(--spacing-3)",
            padding: "var(--spacing-4) var(--spacing-5)",
            backgroundColor: "var(--primary-10)",
            border: "var(--stroke-0) solid var(--primary-200)",
            borderRadius: "var(--radius-3)",
            color: "var(--neutral-1000)",
          }}
        >
          <InfoCircleIcon
            size={20}
            style={{ color: "var(--primary-400)", flexShrink: 0, marginTop: 2 }}
            aria-hidden="true"
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ fontSize: "var(--text-b3)", fontWeight: 700, color: "var(--neutral-1000)" }}>
              Informasi Password Default Akun Baru
            </div>
            <p style={{ margin: 0, fontSize: "var(--text-b3)", lineHeight: 1.5, color: "var(--neutral-900)" }}>
              Setiap akun yang baru ditambahkan otomatis menggunakan password default{" "}
              <code
                style={{
                  padding: "2px 8px",
                  borderRadius: "var(--radius-1)",
                  backgroundColor: "var(--neutral-100)",
                  border: "1px solid var(--primary-200)",
                  color: "var(--primary-500)",
                  fontWeight: 700,
                  fontSize: "var(--text-b3)",
                }}
              >
                password123
              </code>
              . Pengguna dapat mengganti username dan password masing-masing melalui menu <strong>Profil Saya</strong> setelah login.
            </p>
          </div>
        </div>
      )}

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

      {/* ── Form Tambah / Assign Pengguna (khusus Superadmin) ── */}
      {isSuperAdmin && !editing && (
        <div className={styles.card}>
          <div className={styles.cardHead}>
            <h2 className={styles.cardTitle}>Assign Pengguna Baru</h2>
          </div>

          <form action={handleAssign}>
            <div className={styles.formBody}>
              <div className={styles.grid2}>
                <label className={styles.label}>
                  <span className={styles.required}>Email</span>
                  <input
                    className={styles.input}
                    type="email"
                    name="email"
                    placeholder="nama@ugm.ac.id"
                    required
                  />
                </label>

                <label className={styles.label}>
                  Nama / Username (Opsional)
                  <input
                    className={styles.input}
                    type="text"
                    name="username"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    onBlur={() => setUsernameInput((v) => formatTitleCaseName(v))}
                    placeholder="Contoh: Ahmad Rizwan Hamka"
                  />
                </label>
              </div>

              <div className={styles.grid2}>
                <label className={styles.label}>
                  <span className={styles.required}>Role</span>
                  <select
                    className={styles.select}
                    name="role"
                    value={roleInput}
                    onChange={(e) => setRoleInput(e.target.value)}
                    required
                  >
                    <option value="editor">Editor (Hanya Vokasipedia divisi sendiri)</option>
                    <option value="admin">Admin (Semua konten tanpa kelola role)</option>
                  </select>
                </label>

                {roleInput === "editor" && (
                  <label className={styles.label}>
                    <span className={styles.required}>Biro / Kementerian</span>
                    <select className={styles.select} name="division" defaultValue={BEM_DIVISIONS[0]} required>
                      {BEM_DIVISIONS.map((div) => (
                        <option key={div} value={div}>
                          {div}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            </div>

            <div className={styles.formFooter}>
              <span />
              <button type="submit" className={styles.btnPrimary} disabled={isPending}>
                {isPending ? "Menyimpan..." : "Assign Pengguna"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Form Edit Role (khusus Superadmin) ── */}
      {isSuperAdmin && editing && (
        <div className={styles.card}>
          <div className={styles.cardHead}>
            <h2 className={styles.cardTitle}>Ubah Role — {editing.email}</h2>
            <button type="button" className={styles.btnSecondary} onClick={() => setEditing(null)}>
              <ArrowLeftIcon size={16} aria-hidden="true" />
              <span>Batal edit</span>
            </button>
          </div>

          <form action={handleUpdateRole}>
            <input type="hidden" name="id" value={editing.id} />
            <div className={styles.formBody}>
              <div className={styles.grid2}>
                <label className={styles.label}>
                  <span className={styles.required}>Role</span>
                  <select
                    className={styles.select}
                    name="role"
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value)}
                    required
                  >
                    <option value="editor">Editor</option>
                    <option value="admin">Admin</option>
                  </select>
                </label>

                {editRole === "editor" && (
                  <label className={styles.label}>
                    <span className={styles.required}>Biro / Kementerian</span>
                    <select
                      className={styles.select}
                      name="division"
                      value={editDivision}
                      onChange={(e) => setEditDivision(e.target.value)}
                      required
                    >
                      {BEM_DIVISIONS.map((div) => (
                        <option key={div} value={div}>
                          {div}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            </div>

            <div className={styles.formFooter}>
              <span />
              <div className={styles.btnGroup}>
                <button type="button" className={styles.btnSecondary} onClick={() => setEditing(null)}>
                  Batal
                </button>
                <button type="submit" className={styles.btnPrimary} disabled={isPending}>
                  {isPending ? "Menyimpan..." : "Simpan Role"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* ── Daftar Pengguna / Editor ── */}
      <div className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>
            {isSuperAdmin ? "Daftar Pengguna" : "Daftar Editor"}
            <span style={{ fontSize: "var(--text-b4)", fontWeight: 400, color: "var(--neutral-800)", marginLeft: 8 }}>
              {initialUsers.length} akun
            </span>
          </h2>
        </div>

        {initialUsers.length === 0 ? (
          <div className={styles.empty}>
            <ShieldUserIcon size={36} className={styles.emptyIcon} aria-hidden="true" />
            <p>{isSuperAdmin ? "Belum ada pengguna." : "Belum ada akun editor."}</p>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Username (Penyunting)</th>
                  <th>Email</th>
                  <th style={{ width: 130 }}>Role</th>
                  <th>Biro / Kementerian</th>
                  {isSuperAdmin && <th style={{ width: 280 }}>Aksi</th>}
                </tr>
              </thead>
              <tbody>
                {initialUsers.map((u) => {
                  const isSuper = u.role === "super_admin";
                  const badgeCls = localStyles[ROLE_BADGE_CLASS[u.role]] || localStyles.roleEditor;
                  return (
                    <tr key={u.id}>
                      <td>
                        <div className={styles.qText}>{u.username}</div>
                      </td>
                      <td>{u.email || "—"}</td>
                      <td>
                        <span className={`${localStyles.roleBadge} ${badgeCls}`}>
                          {ROLE_LABELS[u.role] || u.role}
                        </span>
                      </td>
                      <td>{u.role === "editor" ? u.division || "Belum dipilih" : "Semua Divisi"}</td>
                      {isSuperAdmin && (
                        <td>
                          {isSuper ? (
                            <span style={{ fontSize: "var(--text-b4)", color: "var(--neutral-700)" }}>
                              Akun Utama
                            </span>
                          ) : (
                            <div className={localStyles.actionGroup}>
                              <button
                                type="button"
                                className={`${localStyles.actionBtn} ${localStyles.actionEdit}`}
                                onClick={() => startEdit(u)}
                              >
                                Ubah Role
                              </button>
                              <button
                                type="button"
                                className={localStyles.actionBtn}
                                disabled={isPending}
                                onClick={() =>
                                  startTransition(async () => {
                                    const res = await resetUserPassword(u.id);
                                    setMsgType(res?.error ? "error" : "success");
                                    setMsg(res?.error || res?.message || "");
                                  })
                                }
                              >
                                Reset PW
                              </button>
                              <span className={localStyles.actionDivider} aria-hidden="true" />
                              <button
                                type="button"
                                className={`${localStyles.actionBtn} ${localStyles.actionDelete}`}
                                disabled={isPending}
                                onClick={() =>
                                  startTransition(async () => {
                                    const res = await deleteUser(u.id);
                                    setMsgType(res?.error ? "error" : "success");
                                    setMsg(res?.error || res?.message || "");
                                  })
                                }
                              >
                                Hapus
                              </button>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
