import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import './globals.css';
import Footer from '@/components/Footer';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' });

export const metadata: Metadata = {
  title: 'Settle | Find Your Next Roommate',
  description: 'The modern, secure way to find compatible roommates and quality shared living spaces.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="font-sans flex flex-col min-h-screen bg-gray-50 text-gray-900">
        <Toaster
          position="top-center"
          toastOptions={{
            style: { borderRadius: '14px', padding: '12px 16px', fontWeight: 500 },
            success: { iconTheme: { primary: '#16a34a', secondary: '#fff' } },
          }}
        />
        <div className="flex-grow">
          {children}
        </div>
        <Footer />
      </body>
    </html>
  );
}
