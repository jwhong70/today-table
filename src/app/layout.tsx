import type { Metadata, Viewport } from 'next';
import NextTopLoader from 'nextjs-toploader';
import { Toaster } from 'sonner';
import './globals.css';

export const metadata: Metadata = {
  title: '오늘의 식탁 | 우리집 맞춤 레시피 & 장보기',
  description:
    '식사 · 국물요리 · 일품요리 · 반찬 4대 카테고리 유튜브 레시피와 인분 조절, 재료 합산 장바구니를 한 번에!',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: '오늘의 식탁',
  },
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
};

export const viewport: Viewport = {
  themeColor: '#12100E',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="min-h-screen text-body-dark antialiased selection:bg-brand/20 selection:text-brand-dark">
        <NextTopLoader color="#EA580C" showSpinner={false} height={2} shadow={false} />
        <Toaster
          position="top-center"
          theme="dark"
          toastOptions={{
            style: {
              background: '#1C1917',
              border: '1px solid rgba(234, 88, 12, 0.4)',
              color: '#F5F5F4',
            },
          }}
        />
        {children}
      </body>
    </html>
  );
}
