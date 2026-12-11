import type { Metadata } from "next";
import "./globals.css";
import "lenis/dist/lenis.css";
import "@fontsource-variable/inter";
import "@fontsource-variable/noto-serif-bengali";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { ScrollToTop } from "@/components/motion/ScrollToTop";

export const metadata: Metadata = {
  metadataBase: new URL("https://kcmsc.edu.bd"),
  title: "K C Model School & College",
  description:
    "Official website of K C Model School & College, Dakshinkhan, Dhaka.",
  openGraph: {
    images: [
      {
        url: "/kcmsc/hero/kcmsc-building.jpg",
        width: 3200,
        height: 1800,
        alt: "K C Model School & College building",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/kcmsc/hero/kcmsc-building.jpg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <SmoothScroll />
        <ScrollToTop />
        {children}
      </body>
    </html>
  );
}
