import type { Metadata, Viewport } from 'next'
import { Archivo, Inter, Space_Mono } from 'next/font/google'
import './globals.css'
import { AppStore } from '@/context/AppStore'
import { AuthProvider } from '@/context/AuthProvider'
import { AuthModal } from '@/components/auth/AuthModal'
import { AmbientBackground } from '@/components/ui/AmbientBackground'
import { Footer } from '@/components/ui/Footer'
import { TopBar } from '@/components/ui/TopBar'
import { BottomTabBar } from '@/components/ui/BottomTabBar'
import { CartDrawer } from '@/components/checkout/CartDrawer'
import { ReceiptModal } from '@/components/checkout/ReceiptModal'
import { AssistantButton } from '@/components/assistant/AssistantButton'
import { AssistantPanel } from '@/components/assistant/AssistantPanel'

const archivo = Archivo({ subsets: ['latin'], weight: ['600', '700', '800', '900'], variable: '--font-display' })
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-body' })
const spaceMono = Space_Mono({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-mono' })

export const metadata: Metadata = {
  title: 'WishMart — Shop Anything. Buy Nothing.',
  description:
    'A guilt-free marketplace: browse, wishlist, and "buy" products that don\'t exist yet. No money ever moves.',
}

export const viewport: Viewport = {
  themeColor: '#2E9E4E',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${archivo.variable} ${inter.variable} ${spaceMono.variable} font-body antialiased`}
      >
        <AuthProvider>
          <AppStore>
            <AmbientBackground />
            <TopBar />
            <main className="mx-auto w-full max-w-6xl px-4 pt-4 md:px-6">
              {children}
            </main>
            <Footer />
            <BottomTabBar />
            <AssistantButton />
            <AssistantPanel />
            <CartDrawer />
            <ReceiptModal />
            <AuthModal />
          </AppStore>
        </AuthProvider>
      </body>
    </html>
  )
}
