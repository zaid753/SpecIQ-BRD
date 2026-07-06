import type { Metadata } from 'next';
import './globals.css';
import Providers from '@/app/providers';
import AnimatedBackground from '@/components/layout/AnimatedBackground';

export const metadata: Metadata = {
  title: 'SpecIQ — AI-Powered BRD Generation',
  description:
    'Turn scattered conversations into professional Business Requirements Documents in minutes. AI-powered ingestion, noise filtering, and structured output.',
  keywords: [
    'BRD',
    'Business Requirements Document',
    'AI',
    'requirements management',
    'SpecIQ',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-[#fafafa] dark:bg-[#0a0a0a] text-gray-900 antialiased dark:text-gray-100 relative overflow-x-hidden selection:bg-indigo-500/30">
        <Providers>
          <AnimatedBackground />
          {children}
        </Providers>
      </body>
    </html>
  );
}
