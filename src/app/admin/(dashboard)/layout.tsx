import { requireAdmin } from "@/lib/session";
import { AdminNavigation } from "./AdminNavigation";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();

  return (
    <div className="kc-admin min-h-screen">
      <AdminNavigation email={user.email} />
      <main className="admin-main">
        <div className="admin-content">{children}</div>
      </main>
    </div>
  );
}
