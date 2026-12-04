import type { Metadata } from "next";
import { Bricolage_Grotesque, Public_Sans } from "next/font/google";
import { APP_NAME, TAGLINE } from "@/config/brand";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const body = Public_Sans({ subsets: ["latin"], variable: "--font-public" });

export const metadata: Metadata = {
  title: `${APP_NAME} | ${TAGLINE}`,
  description:
    "Understand your home's energy needs, get a preliminary solar recommendation and connect with a solar installer in Nigeria.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={`${display.variable} ${body.variable}`}>
      <body className="bg-white font-body text-slate-900 antialiased">{children}</body>
    </html>
  );
}
