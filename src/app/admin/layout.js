import AdminSidebar from "@/components/layout/AdminSidebar";
import { getCurrentAdmin } from "@/lib/auth";
import styles from "./admin-layout.module.css";

export const metadata = {
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminLayout({ children }) {
  const auth = await getCurrentAdmin();

  return (
    <div className={styles.shell}>
      <AdminSidebar profile={auth?.profile || null} />
      <main className={styles.main}>{children}</main>
    </div>
  );
}
