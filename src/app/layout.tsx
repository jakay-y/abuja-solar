import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import { Opening } from "@/components/Opening";
import { site } from "@/lib/site";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

const title = "Solar panel installation in Abuja | Abuja Solar & Energy";
const description = "Solar panels, hybrid inverters and lithium batteries for Abuja homes and businesses. See how your lights stay on, and get a free quote on WhatsApp.";
export const metadata: Metadata = {
  metadataBase: new URL(site.url), title, description, alternates: { canonical: "/" },
  openGraph: { title: "When the grid fails, your lights stay on.", description, url: "/", siteName: site.name, locale: "en_NG", type: "website", images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "A modern house with every room lit under a dark evening sky" }] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#f7f6f3" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" suppressHydrationWarning className={manrope.variable}>
      <body><Opening />{children}</body>
    </html>
  );
}
