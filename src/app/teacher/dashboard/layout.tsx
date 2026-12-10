import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Teacher Dashboard | KCMSC",
  description: "Manage your KCMSC faculty profile and account.",
  robots: { index: false, follow: false },
};

export default function TeacherDashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
