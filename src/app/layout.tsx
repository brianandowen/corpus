import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Corpus — 健身哲學紀錄",
  description: "三週健身紀錄系統｜為己 vs 為人？",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-TW">
      <body className="paper-bg min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
