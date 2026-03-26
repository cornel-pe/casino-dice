import type { ReactNode } from 'react';
import './globals.css';

export const metadata = {
  title: 'Dice',
  description: 'Dice game',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-bg min-h-screen dark" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
