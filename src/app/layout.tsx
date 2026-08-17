import type { Metadata } from "next";
import { Suspense } from "react";
import { Plus_Jakarta_Sans, Outfit } from "next/font/google";
import "./globals.css";
import LenisProvider from "@/components/providers/LenisProvider";
import AuthSyncListener from "@/components/auth/AuthSyncListener";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SpokenOdyssey Smart Glasses — Premium Flagship Store",
  description: "Experience the flagship 4K HDR Voice-Activated Smart Recording Glasses. Hands-free capture, 3D spatial audio, and instant AI memory sync.",
  keywords: ["Smart Glasses", "Recording Glasses", "SpokenOdyssey", "4K Video Glasses", "Voice Memory Vault", "AI Glasses"],
  openGraph: {
    title: "SpokenOdyssey Smart Glasses Store",
    description: "Capture life's precious moments hands-free in 4K HDR and spatial 3D audio.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`h-full antialiased ${plusJakartaSans.variable} ${outfit.variable}`}>
      <body className="min-h-full flex flex-col bg-white text-gray-900 font-sans overflow-x-hidden selection:bg-[#2563EB] selection:text-white">
        <Suspense fallback={null}>
          <AuthSyncListener />
        </Suspense>
        <LenisProvider>
          {children}
        </LenisProvider>
      </body>
    </html>
  );
}
