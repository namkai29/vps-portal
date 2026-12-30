import { Be_Vietnam_Pro, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import Header from './_phan/Header';
import Footer from './_phan/Footer';

// Chu cua giao dien mau: Be Vietnam Pro cho chu thuong, Plus Jakarta Sans cho tieu de,
// JetBrains Mono cho so va hostname.
const chu = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-be-vietnam',
  display: 'swap',
});
const chuTieuDe = Plus_Jakarta_Sans({
  subsets: ['latin', 'vietnamese'],
  weight: ['600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});
const chuSo = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata = {
  title: 'VPS Portal — Máy chủ ảo Ukraine & Hà Lan',
  description: 'Nền tảng kinh doanh và quản lý dịch vụ máy chủ ảo VPS',
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi" className={`${chu.variable} ${chuTieuDe.variable} ${chuSo.variable}`}>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <Header />
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
