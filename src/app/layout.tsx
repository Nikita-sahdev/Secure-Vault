import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { VaultProvider } from "@/context/VaultContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Secure Vault | Zero-Knowledge Password Manager",
  description:
    "A client-side, frontend-only encrypted credential store utilizing browser-native AES-GCM-256 and PBKDF2 cryptography.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full dark antialiased">
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-full flex flex-col font-sans bg-bg-primary text-text-primary`}
      >
        <VaultProvider>{children}</VaultProvider>
      </body>
    </html>
  );
}
