"use client";

import Image from "next/image";
import { useFormStatus } from "react-dom";
import { login } from "./actions";
import styles from "./login.module.css";

function LoginCardBody({ errorMessage }) {
  const { pending } = useFormStatus();

  return (
    <div
      className={`${styles.cardFrame} ${pending ? styles.cardFrameLoading : ""}`}
      aria-busy={pending}
    >
      <div className={styles.card}>
        <div className={styles.brand}>
          <Image src="/icons/Logo.webp" alt="Logo BEM KM SV UGM" width={48} height={48} />
          <div>
            <p className={styles.brandTitle}>BEM KM SV UGM</p>
            <p className={styles.brandSub}>Area Pengelolaan Konten</p>
          </div>
        </div>

        <h1 className={styles.heading}>Masuk ke Admin</h1>

        {errorMessage && !pending && (
          <p className={styles.errorMsg} role="alert">
            {errorMessage}
          </p>
        )}

        <div className={styles.fields}>
          <label className={styles.label} htmlFor="identifier">
            Email atau Username
            <input
              className={styles.input}
              id="identifier"
              name="identifier"
              type="text"
              autoComplete="username"
              readOnly={pending}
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
              readOnly={pending}
              required
            />
          </label>
          <button type="submit" className={styles.btn} disabled={pending}>
            {pending ? "Memproses..." : "Masuk"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function LoginCard({ errorMessage }) {
  return (
    <form action={login} className={styles.formWrap}>
      <LoginCardBody errorMessage={errorMessage} />
    </form>
  );
}
