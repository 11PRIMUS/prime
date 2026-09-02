import './globals.css'
import type { Metadata } from 'next'
import { Newsreader } from 'next/font/google'

const newsreader = Newsreader({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Alok',
  description: 'Portfolio',
  icons: {
    icon: '/nagi-hq.png',
  },
  openGraph: {
    images: ['/nagi-hq.png'],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/nagi-hq.png'],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={newsreader.className}>{children}</body>
    </html>
  )
}
