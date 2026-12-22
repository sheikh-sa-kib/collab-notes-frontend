import type { Metadata } from 'next';
import Link from 'next/link';
import { HeaderUser } from '@/components/HeaderUser';
import { schibsted, newsreader, plexMono } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: 'Marginalia | Collaborative Notes',
  description: 'Write notes together in real time. Keep typing offline and your changes merge when you are back.',
};

export default function RootLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${newsreader.variable} ${schibsted.variable} ${plexMono.variable}`}>
      <body className="bg-paper text-ink antialiased min-h-screen flex flex-col selection:bg-mark">
        {/* Wakes the free Render backend early; it sleeps after 15 idle minutes. */}
        <img src="https://collab-notes-backend-awho.onrender.com/healthz" alt="" hidden />
        <header className="h-14 border-b border-rule px-4 sm:px-6 flex items-center justify-between gap-3 text-[0.9375rem] select-none sticky top-0 bg-paper-raised z-30">
          <div className="flex items-center gap-4 sm:gap-7 min-w-0">
            <Link href="/" className="font-serif font-semibold text-xl text-ink tracking-tight whitespace-nowrap">
              <span className="bg-mark rounded-sm">Margin</span>alia
            </Link>
            <nav className="flex items-center gap-4 text-ink-2 whitespace-nowrap">
              <Link href="/" className="hidden sm:inline hover:text-quill transition-colors">
                Your notes
              </Link>
              <Link href="/search" className="hover:text-quill transition-colors">
                Search
              </Link>
              <Link href="/lab" className="hover:text-quill transition-colors">
                Lab
              </Link>
            </nav>
          </div>
          <div id="header-user-slot" className="flex items-center gap-3">
            <HeaderUser />
          </div>
        </header>

        <main className="flex-1 flex flex-col relative">{children}</main>

        {modal}
      </body>
    </html>
  );
}
