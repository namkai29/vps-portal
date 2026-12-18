export const metadata = {
  title: 'VPS Portal',
  description: 'Nen tang kinh doanh va quan ly dich vu may chu ao VPS',
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body style={{ fontFamily: 'system-ui, sans-serif', margin: 0, color: '#1f2933' }}>
        {children}
      </body>
    </html>
  );
}
