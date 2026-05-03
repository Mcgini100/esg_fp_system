import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'ESG-FP Real-Time Monitoring | Zimbabwe Banks',
  description: 'Environmental, Social, and Governance monitoring system for Zimbabwean commercial banks',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} bg-slate-50 dark:bg-black antialiased`}>
        {children}
      </body>
    </html>
  )
}