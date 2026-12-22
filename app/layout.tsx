import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Khelad Matter | AI CV Builder",
  description: "Build a professional, ATS-aware CV in Arabic or English.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}