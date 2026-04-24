import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/sidebar";

export const metadata: Metadata = {
  title: "Wichtelalm — Renovierungsrechner",
  description:
    "Planungs- und Kalkulationsapp für den Kauf und die Renovierung der Wichtelalm.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <body>
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1 px-8 py-8 max-w-[1400px]">{children}</main>
        </div>
      </body>
    </html>
  );
}
