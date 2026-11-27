import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { PageChrome } from "@/components/layout/PageChrome";
const serif = Cormorant_Garamond({ subsets: ["cyrillic", "latin"], weight: ["500", "700"], variable: "--font-serif" });
const sans = Inter({ subsets: ["cyrillic", "latin"], variable: "--font-sans" });
export const metadata: Metadata = { title: "New Year Multimedia 2027", description: "Мартагдашгүй дурсамж." };
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#080F20",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="mn" className="dark"><body className={`${serif.variable} ${sans.variable} font-sans`}>{children}<PageChrome /></body></html>);
}
