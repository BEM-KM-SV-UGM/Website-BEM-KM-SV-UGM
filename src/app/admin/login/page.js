import LoginCard from "./LoginCard";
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
      <LoginCard errorMessage={errorMessage} />
    </div>
  );
}
