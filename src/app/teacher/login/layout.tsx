import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Teacher Login | KCMSC",
  description: "Sign in to the KCMSC faculty portal.",
  robots: { index: false, follow: false },
};

export default function TeacherLoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
