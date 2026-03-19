import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GBA Tech Ecosystem Graph",
  description: "Greater Bay Area Tech Ecosystem Graph Visualization",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased dark">
      <body className="h-full flex flex-col bg-slate-950 text-slate-100 font-sans">
        {children}
      </body>
    </html>
  );
}
