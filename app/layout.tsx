import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'GitVisual — Learn Git by Visualizing It',
  description:
    'Interactive Git repository simulator with an animated Stickman HEAD actor, live commit DAG, and step-by-step explanations.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#F6F4F0] text-[#111111]">
        {children}
      </body>
    </html>
  );
}
