import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppPreferencesProvider } from "../context/AppPreferencesContext";
import PinLockOverlay from "../components/PinLockOverlay";
import QuickAddModal from "../components/QuickAddModal";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WealthOS — Personal AI Financial Operating System",
  description:
    "WealthOS: track all your money in one place, understand spending, manage bills, monitor investments and loans, and get smart financial insights.",
  manifest: "/manifest.webmanifest",
  applicationName: "WealthOS",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050507",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#050507] text-white">
        <AppPreferencesProvider>
          {children}
          <QuickAddModal />
          <PinLockOverlay />
        </AppPreferencesProvider>
      </body>
    </html>
  );
}
