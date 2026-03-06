import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: {
    default: 'CostGuardAI — AI-Powered Cloud Cost Monitoring',
    template: '%s | CostGuardAI',
  },
  description:
    'Stop overpaying for cloud. CostGuardAI monitors your AWS, GCP, and Azure costs with AI-powered alerts and optimization recommendations.',
  keywords: ['cloud cost', 'AWS', 'GCP', 'Azure', 'cost monitoring', 'FinOps', 'cost optimization'],
  authors: [{ name: 'ThreeStack', url: 'https://threestack.io' }],
  creator: 'ThreeStack',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://costguardai.threestack.io',
    title: 'CostGuardAI — AI-Powered Cloud Cost Monitoring',
    description: 'Stop overpaying for cloud. Monitor AWS, GCP, and Azure costs with AI.',
    siteName: 'CostGuardAI',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CostGuardAI — AI-Powered Cloud Cost Monitoring',
    description: 'Stop overpaying for cloud. Monitor AWS, GCP, and Azure costs with AI.',
    creator: '@threestack',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} dark`} suppressHydrationWarning>
      <body className={inter.className}>{children}</body>
    </html>
  )
}
