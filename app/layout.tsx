import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MoneyTrack - Finance Tracker",
  description: "Kelola keuangan Anda dengan mudah bersama MoneyTrack",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "MoneyTrack"
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#0B0F19",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <body className={`${inter.className} bg-background min-h-screen overflow-hidden antialiased`}>
        {/* Mobile App Container - Full Screen */}
        <div className="w-full max-w-[100vw] bg-background h-[100dvh] relative flex flex-col overflow-hidden">
          {children}
        </div>
      </body>
    </html>
  );
}
