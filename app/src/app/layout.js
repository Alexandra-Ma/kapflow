import favicon from '@assets/favicon/favicon.png'
import { Inter } from 'next/font/google'
import { LogProvider } from './Context/AuthContext'
import { FacebookProvider } from './Context/FacebookContext'
import { StorageProvider } from './Context/StorageContext'
import { TabProvider } from './Context/TabContext'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Kapflow',
  icons: {
    icon: favicon.src,
  }
}

export default function RootLayout({ children }) {

  return (
    <html>
      <script async defer crossOrigin="anonymous" src="https://connect.facebook.net/fr_FR/sdk.js"></script>
      <LogProvider>
        <StorageProvider>
          <FacebookProvider>
            <TabProvider>
              <body className={inter.className}>{children}</body>
            </TabProvider>
          </FacebookProvider>
        </StorageProvider>
      </LogProvider>
    </html>
  )
}
