import type { Metadata } from 'next';
import '../globals.css';
import { interFont, jakartaFont } from '../fonts';

export const metadata: Metadata = {
  title: {
    default: 'Klinik CMS Yönetim Paneli | Prof. Dr. Mustafa Özdemir',
    template: '%s | Klinik CMS',
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" dir="ltr" className={`${interFont.variable} ${jakartaFont.variable}`}>
      <body className="min-h-screen flex flex-col font-sans bg-slate-50">
        {children}
      </body>
    </html>
  );
}
