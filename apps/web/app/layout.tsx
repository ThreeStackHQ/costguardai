import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'CostGuardAI',
    template: '%s | CostGuardAI',
  },
  description: 'AI API cost monitoring and optimization across OpenAI, Anthropic, Gemini, Cohere, and Mistral.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-slate-950 text-white antialiased">{children}</body>
    </html>
  )
}
