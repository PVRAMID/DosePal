import './globals.css'

export const metadata = {
  title: 'Medical Dosage Calculator',
  description: 'Mobile-optimized dosage calculator for healthcare professionals',
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
    viewportFit: 'cover'
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Dosage Calculator'
  },
  formatDetection: {
    telephone: false
  },
  themeColor: '#3b82f6'
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* iPhone-specific meta tags */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Dosage Calculator" />
        <meta name="mobile-web-app-capable" content="yes" />
        
        {/* Prevent zoom on input focus */}
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
        
        {/* Theme colors */}
        <meta name="theme-color" content="#3b82f6" />
        <meta name="msapplication-navbutton-color" content="#3b82f6" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        
        {/* Disable automatic detection of phone numbers */}
        <meta name="format-detection" content="telephone=no" />
      </head>
      <body className="bg-gray-50 min-h-screen">
        <div className="min-h-screen flex flex-col">
          {children}
        </div>
      </body>
    </html>
  )
}