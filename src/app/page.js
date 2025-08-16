'use client'

import MobileLayout from '@/components/MobileLayout'

export default function HomePage() {
  return (
    <MobileLayout title="Medical Dosage Calculator">
      <div className="space-y-6">
        {/* Welcome card */}
        <div className="card">
          <h2 className="text-mobile-lg font-semibold text-gray-900 mb-2">
            Welcome
          </h2>
          <p className="text-mobile-base text-gray-600">
            This mobile-optimized calculator helps healthcare professionals calculate medication dosages safely and accurately.
          </p>
        </div>
        
        {/* Test touch targets */}
        <div className="card">
          <h3 className="text-mobile-base font-medium text-gray-900 mb-4">
            Touch Target Test
          </h3>
          <div className="space-y-3">
            <button className="btn-primary w-full">
              Primary Button (44px min height)
            </button>
            <button className="btn-secondary w-full">
              Secondary Button (44px min height)
            </button>
            <input 
              type="text" 
              placeholder="Test input field (44px min height)"
              className="input-field"
            />
          </div>
        </div>
        
        {/* Mobile optimization info */}
        <div className="card">
          <h3 className="text-mobile-base font-medium text-gray-900 mb-2">
            Mobile Features
          </h3>
          <ul className="text-mobile-sm text-gray-600 space-y-1">
            <li>✓ iPhone viewport optimization</li>
            <li>✓ Touch-friendly 44px minimum targets</li>
            <li>✓ Orientation change handling</li>
            <li>✓ Safe area insets for notched devices</li>
            <li>✓ PWA-ready configuration</li>
            <li>✓ Offline-capable static export</li>
          </ul>
        </div>
      </div>
    </MobileLayout>
  )
}