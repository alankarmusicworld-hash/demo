import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { LibraryProvider } from '@/context/library-provider';
import { MemberDialogProvider } from '@/context/member-dialog-provider';
import { BookDialogProvider } from '@/components/add-book-provider';
import { AuthProvider } from '@/context/auth-provider';
import { Inter, Space_Grotesk } from 'next/font/google'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' })

export const metadata: Metadata = {
  title: 'BiblioTech Pro',
  description: 'A modern library management system.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
       <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const theme = localStorage.getItem('theme') || 'light';
                  if (theme === 'dark') {
                    document.documentElement.classList.add('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className={`${inter.variable} ${spaceGrotesk.variable} font-sans`}>
        <LibraryProvider>
          <AuthProvider>
            <MemberDialogProvider>
              <BookDialogProvider>
                {children}
                <Toaster />
              </BookDialogProvider>
            </MemberDialogProvider>
          </AuthProvider>
        </LibraryProvider>
      </body>
    </html>
  );
}
