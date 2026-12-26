import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import { Toaster } from 'sonner';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import { AuthProvider } from '@/components/AuthContext';
import { CompareProvider } from '@/components/CompareContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CompareBar } from '@/components/CompareBar';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  title: {
    default: 'HIVE — Find Your Place. Build Your Future.',
    template: '%s | HIVE Real Estate',
  },
  description:
    'Discover verified luxury villas, modern apartments, independent houses, commercial towers, and plots with AI-powered property search and curated market intelligence.',
  keywords: [
    'HIVE',
    'real estate',
    'luxury villas',
    'apartments',
    'buy home',
    'rent apartment',
    'AI property search',
    'commercial real estate',
  ],
  openGraph: {
    title: 'HIVE — AI-Powered Real Estate Platform',
    description: 'Find Your Place. Build Your Future.',
    type: 'website',
    siteName: 'HIVE',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col font-sans">
        <ThemeProvider>
          <AuthProvider>
            <CompareProvider>
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
              <CompareBar />
              <Toaster position="top-right" richColors closeButton />
            </CompareProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
