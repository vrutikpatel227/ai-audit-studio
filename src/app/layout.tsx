import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppStoreProvider } from "@/features/store/app-store";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AI Audit Studio — Enterprise Website & Software Auditing Platform",
  description:
    "Analyze websites, source code, APIs and databases with intelligent software auditing. Discover issues, measure quality and generate comprehensive technical reports.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#050507] text-[#FAFAFA] selection:bg-[#3B82F6]/30 selection:text-white">
        <AppStoreProvider>{children}</AppStoreProvider>
      </body>
    </html>
  );
}
