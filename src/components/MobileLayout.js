'use client'

import { useState, useEffect } from 'react'

export default function MobileLayout({ children, title = "Medical Dosage Calculator" }) {
  const [orientation, setOrientation] = useState('portrait')
  
  useEffect(() => {
    const handleOrientationChange = () => {
      setOrientation(window.innerHeight > window.innerWidth ? 'portrait' : 'landscape')
    }
    
    // Set initial orientation
    handleOrientationChange()
    
    // Listen for orientation changes
    window.addEventListener('resize', handleOrientationChange)
    window.addEventListener('orientationchange', handleOrientationChange)
    
    return () => {
      window.removeEventListener('resize', handleOrientationChange)
      window.removeEventListener('orientationchange', handleOrientationChange)
    }
  }, [])
  
  return (
    <div className={`min-h-screen bg-gray-50 ${orientation === 'landscape' ? 'landscape' : 'portrait'}`}>
      {/* Header with safe area consideration */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="px-4 py-3 safe-area-inset-top">
          <h1 className="text-mobile-lg font-semibold text-gray-900 text-center">
            {title}
          </h1>
        </div>
      </header>
      
      {/* Main content area with proper spacing */}
      <main className="flex-1 px-4 py-6 pb-safe-area-inset-bottom">
        <div className="max-w-md mx-auto space-y-6">
          {children}
        </div>
      </main>
      
      {/* Bottom safe area for iPhone home indicator */}
      <div className="h-safe-area-inset-bottom bg-gray-50"></div>
    </div>
  )
}

// Hook for detecting touch device
export function useIsTouchDevice() {
  const [isTouchDevice, setIsTouchDevice] = useState(false)
  
  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0)
  }, [])
  
  return isTouchDevice
}

// Hook for viewport dimensions
export function useViewport() {
  const [viewport, setViewport] = useState({
    width: 0,
    height: 0,
    isPortrait: true
  })
  
  useEffect(() => {
    const updateViewport = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      setViewport({
        width,
        height,
        isPortrait: height > width
      })
    }
    
    updateViewport()
    window.addEventListener('resize', updateViewport)
    window.addEventListener('orientationchange', updateViewport)
    
    return () => {
      window.removeEventListener('resize', updateViewport)
      window.removeEventListener('orientationchange', updateViewport)
    }
  }, [])
  
  return viewport
}