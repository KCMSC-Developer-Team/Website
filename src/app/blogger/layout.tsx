import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blogger Portal | KCMSC",
  description: "KCMSC blogger portal.",
  robots: { index: false, follow: false },
};

export default function BloggerLayout({ children }: { children: React.ReactNode }) {
  return children;
}
