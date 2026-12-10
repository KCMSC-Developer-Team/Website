import { requireAdmin } from "@/lib/session";
import { AdminNavigation } from "./AdminNavigation";
import { prisma } from "@/lib/db";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const newComplaintCount = await prisma.complaint.count({
    where: { status: "NEW", isArchived: false },
  });

  return (
    <div className="kc-admin min-h-screen">
      <AdminNavigation email={user.email} initialNewComplaintCount={newComplaintCount} />
      <main className="admin-main">
        <div className="admin-content">{children}</div>
      </main>
    </div>
  );
}
