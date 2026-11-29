import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "INSERT DISK 404 — CRT Recovery Terminal",
  description:
    "Late-1980s amber-phosphor disk recovery terminal. The page you requested could not be found.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1a1a16",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col bg-crt text-amber font-mono">
        {children}
      </body>
    </html>
  );
}
