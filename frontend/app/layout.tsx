
import type { Metadata } from "next";
import Sidebar from "./components/Sidebar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Knowledge AI",
  description: "Enterprise AI Knowledge Assistant",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="flex h-screen overflow-hidden bg-[#171a19] text-[#e7ebe8]">
          <Sidebar />

          <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#171a19]">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
