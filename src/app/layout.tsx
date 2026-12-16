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
  metadataBase: new URL("https://ai-audit-studio.onrender.com"),
  title: "AI Audit Studio — Enterprise Website & Software Auditing Platform",
  description:
    "Analyze websites, source code, APIs and databases with intelligent software auditing. Discover issues, measure quality and generate comprehensive technical reports.",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/logo.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "AI Audit Studio — Website & Software Auditing Platform",
    description:
      "Automated security, performance, code quality, and PDF technical auditing.",
    url: "https://ai-audit-studio.onrender.com",
    siteName: "AI Audit Studio",
    images: [{ url: "/logo.png", width: 512, height: 512, alt: "AI Audit Studio" }],
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "AI Audit Studio",
    description: "Enterprise Website & Software Auditing Platform",
    images: ["/logo.png"],
  },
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
