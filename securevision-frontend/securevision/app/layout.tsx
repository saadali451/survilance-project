import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SecureVision | AI-Powered Surveillance',
  description: 'Real-time AI threat detection and security monitoring platform',
  icons: {
    icon: '/favicon.png',
  },  
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="noise bg-[#0A0A0F] min-h-screen text-white">
        {children}
      </body>
    </html>
  );
}
