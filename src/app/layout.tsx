
import type { Metadata, Viewport } from "next";
import { withBasePath } from "@/lib/paths";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dreamy Gallery — a little world of wonder",
  description: "Save, curate, and revisit your favorite dreamlike artwork — even offline.",
  manifest: withBasePath("/manifest.json"),
  icons: {
    icon: withBasePath("/icon.svg"),
    shortcut: withBasePath("/icon.svg"),
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Dreamy Gallery",
  },
};

export const viewport: Viewport = {
  themeColor: "#faf7f8",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}


