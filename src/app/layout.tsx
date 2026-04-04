import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import './solid-theme-overrides.css'
import { AuthProvider } from '@/contexts/AuthContext'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'PayOut - Connect Startups with Investors',
  description: 'Revolutionary platform connecting innovative startups with investors',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
