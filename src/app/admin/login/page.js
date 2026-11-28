import Image from "next/image";
import { login } from "./actions";
import styles from "./login.module.css";

export const metadata = { title: "Login Admin | BEM KM SV UGM" };

export default async function AdminLoginPage({ searchParams }) {
  const params = await searchParams;
  const errorCode = params?.error;
  const errorMessage =
    errorCode === "unassigned"
      ? "Akun ini belum didaftarkan oleh Superadmin."
      : errorCode
        ? "Email/username atau password salah."
        : null;

  return (
    <div className={styles.shell}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <Image src="/icons/Logo.webp" alt="Logo BEM KM SV UGM" width={48} height={48} />
          <div>
            <p className={styles.brandTitle}>BEM KM SV UGM</p>
            <p className={styles.brandSub}>Area Pengelolaan Konten</p>
          </div>
        </div>

        <h1 className={styles.heading}>Masuk ke Admin</h1>

        {errorMessage && (
          <p className={styles.errorMsg} role="alert">
            {errorMessage}
          </p>
        )}

        <form action={login} className={styles.form}>
          <label className={styles.label} htmlFor="identifier">
            Email atau Username
            <input
              className={styles.input}
              id="identifier"
              name="identifier"
              type="text"
              autoComplete="username"
              required
            />
          </label>
          <label className={styles.label} htmlFor="password">
            Password
            <input
              className={styles.input}
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          <button type="submit" className={styles.btn}>
            Masuk
          </button>
        </form>
      </div>
    </div>
  );
}
