import type { Metadata } from "next";
import { Prompt, Sarabun } from "next/font/google";
import "./globals.css";

const prompt = Prompt({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-prompt",
});

const sarabun = Sarabun({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sarabun",
});

export const metadata: Metadata = {
  title: {
    default: "Punisa Resident | ภูณิศา เรสซิเดนท์ หอพักและอพาร์ทเม้นท์บางแสน ใกล้ม.บูรพา",
    template: "%s | Punisa Resident",
  },
  description:
    "ศูนย์รวมหอพัก อพาร์ทเม้นท์ คอนโด และทาวน์เฮาส์ในเครือภูณิศา เรสซิเดนท์ (กรีนเพลส, บ้านภูณิศา, ภูณิศาวิลล่า, วันแสนสุข, เดอะบีชบางแสน) มาตรฐาน พม. ใกล้มหาวิทยาลัยบูรพา",
  openGraph: {
    title: "Punisa Resident | ภูณิศา เรสซิเดนท์ บางแสน",
    description: "หอพัก อพาร์ทเม้นท์ คอนโด รายวัน-รายเดือน ใกล้ม.บูรพา บางแสน ชลบุรี",
    type: "website",
    locale: "th_TH",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={`${prompt.variable} ${sarabun.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-[#21333F]">{children}</body>
    </html>
  );
}
