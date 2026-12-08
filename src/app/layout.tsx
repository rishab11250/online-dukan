import type { Metadata } from "next";
import AuthCartSync from "@/components/providers/AuthCartSync";
import "./globals.css";

export const metadata: Metadata = {
  title: process.env.STORE_NAME || "Online Dukan",
  description: "Full-stack Next.js e-commerce store with Cash on Delivery.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-slate-50 text-slate-900">
        <AuthCartSync>{children}</AuthCartSync>
      </body>
    </html>
  );
}
