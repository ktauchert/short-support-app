import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Short Support App",
  description: "A lightweight issue tracking dashboard for GitLab projects, built with Next.js and Tailwind CSS.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased flex flex-col min-h-screen`}
      >
        <header className="glass border-b border-slate-700 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 py-6">
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 via-violet-400 to-orange-400 bg-clip-text text-transparent">Short Support App</h1>
              <nav className="flex gap-4">
                <a href="/" className="px-4 py-2 rounded-lg font-medium text-slate-200 hover:text-cyan-300 transition-colors">
                  Dashboard
                </a>
                <a href="/overview" className="px-4 py-2 rounded-lg font-medium text-slate-200 hover:text-cyan-300 transition-colors">
                  Overview
                </a>
              </nav>
            </div>
          </div>
        </header>
        <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
          {children}
        </main>
        <footer className="glass border-t border-slate-700 mt-12">
          <div className="max-w-7xl mx-auto px-6 py-6 text-center text-slate-400 text-sm">
            &copy; 2026 Short Support App
          </div>
        </footer>
      </body>
    </html>
  );
}
