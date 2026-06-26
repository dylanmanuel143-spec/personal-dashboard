import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import {
  AppProvider,
  TaskProvider,
  CalendarProvider,
  NotesProvider,
  FilesProvider,
  HistoryProvider,
  ClassScheduleProvider,
} from './providers'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Personal Work Manager',
  description: 'Organize your tasks, calendar, notes, and learning materials',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFF8FB' },
    { media: '(prefers-color-scheme: dark)', color: '#2A1F2E' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="font-sans antialiased">
        <AppProvider>
          <TaskProvider>
            <CalendarProvider>
              <NotesProvider>
                <FilesProvider>
                  <HistoryProvider>
                    <ClassScheduleProvider>
                      {children}
                    </ClassScheduleProvider>
                  </HistoryProvider>
                </FilesProvider>
              </NotesProvider>
            </CalendarProvider>
          </TaskProvider>
        </AppProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
