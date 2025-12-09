import '@/styles/globals.css'
import 'react-toastify/dist/ReactToastify.css';
import { ReactNode } from 'react'
import Nav from '@/components/Nav'
import Providers from '@/components/Providers'
import { AuthProvider } from '@/context/AuthContext'
import { ToastContainer } from 'react-toastify';

export const metadata = {
  title: 'HelpDeskPro – Support Ticket System',
  description: 'Manage and track support tickets efficiently',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#F7F3FF] text-[#1B1B1B]" suppressHydrationWarning>
        <Providers>
          <AuthProvider>
            <Nav />
            <main className="max-w-6xl mx-auto px-4 py-6">
              {children}
            </main>
            <ToastContainer position="bottom-right" />
          </AuthProvider>
        </Providers>
      </body>
    </html>
  )
}

