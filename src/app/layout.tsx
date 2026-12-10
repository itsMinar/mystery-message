import { ThemeProvider } from '@/components/ThemeProvider';
import { Toaster } from '@/components/ui/sonner';
import AuthProvider from '@/context/AuthProvider';
import type { Metadata } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL || 'http://localhost:3000'),
  title: 'Mystery Message',
  description:
    'Mystery Message is a platform that allows users to send and receive messages without revealing their identities.',
  keywords: [
    'Mystery Message',
    'Anonymous messaging',
    'Private messaging',
    'Anonymous chat',
    'Confidential communication',
    'Privacy messaging',
    'Anonymous texts',
    'Private messages',
    'Anonymous platform',
    'Anonymous board',
    'Private chat',
    'Online messaging',
    'Anonymous tool',
  ],
  openGraph: {
    title: 'Mystery Message',
    description:
      'Mystery Message is a platform that allows users to send and receive messages without revealing their identities.',
    images: [
      {
        url: '/mystery.png',
        width: 800,
        height: 600,
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            {children}
            <Toaster richColors position="bottom-right" />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
