# Design Document

## Overview

The Medical Dosage Calculator is a Next.js web application optimized for iPhone devices, designed to help healthcare professionals calculate medication dosages safely and accurately. The application follows a progressive workflow from drug selection through dosage calculation to administration logging, with all data stored locally for offline functionality and privacy compliance.

## Architecture

### Technology Stack
- **Frontend Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS for responsive design
- **Language**: JavaScript (ES6+)
- **Local Storage**: Browser localStorage API with JSON serialization
- **State Management**: React useState and useContext for global state
- **API Integration**: Fetch API for optional drug database queries
- **Build Target**: Static export for embedding in iDevice view

### Application Structure
```
src/
├── app/
│   ├── layout.js          # Root layout with mobile viewport
│   ├── page.js            # Main calculator interface
│   └── history/
│       └── page.js        # Administration history view
├── components/
│   ├── DrugSelector.js    # Drug name input with predictive search
│   ├── DoseCalculator.js  # Neat dose and dilution inputs
│   ├── VolumeCalculator.js # Desired dose and volume calculation
│   ├── SyringeSelector.js # Syringe size selection
│   ├── SyringeVisual.js   # Visual syringe representation
│   ├── AdministrationLog.js # Logging and history display
│   └── MobileLayout.js    # iPhone-optimized container
├── lib/
│   ├── calculations.js    # Dosage calculation utilities
│   ├── storage.js         # Local storage management
│   ├── drugDatabase.js    # Common drugs and API integration
│   └── validation.js      # Input validation functions
└── data/
    └── commonDrugs.json   # Predefined drug list with dosages
```

## Components and Interfaces

### DrugSelector Component
**Purpose**: Handles drug name input with predictive search and auto-population

**Props**:
- `onDrugSelect: (drug) => void` - Callback when drug is selected
- `selectedDrug: object` - Currently selected drug object

**State**:
- `searchTerm: string` - Current search input
- `suggestions: array` - Filtered drug suggestions
- `isCustom: boolean` - Whether custom drug entry is active

**Key Features**:
- Debounced search input for performance
- Fuzzy matching against common drugs database
- API integration for external drug databases
- Custom drug entry fallback

### DoseCalculator Component
**Purpose**: Manages neat drug dose input and dilution calculations

**Props**:
- `drug: object` - Selected drug with potential auto-populated dose
- `onDoseChange: (dose) => void` - Callback when dose is calculated

**State**:
- `neatDose: object` - {amount, unit, volume, volumeUnit}
- `dilution: object` - {diluent, volume, finalConcentration}
- `isDiluted: boolean` - Whether dilution is being used

**Calculations**:
- Final concentration = (neat amount) / (neat volume + dilution volume)
- Validation of positive numeric inputs
- Unit consistency checking

### VolumeCalculator Component
**Purpose**: Calculates volume to administer based on desired dose

**Props**:
- `concentration: object` - Final drug concentration
- `onVolumeCalculated: (volume) => void` - Callback with calculated volume

**State**:
- `desiredDose: number` - Target dose to administer
- `calculatedVolume: number` - Resulting volume to draw

**Calculation**:
- Volume = (desired dose) / (concentration per unit volume)

### SyringeSelector Component
**Purpose**: Recommends and allows selection of appropriate syringe size

**Props**:
- `requiredVolume: number` - Volume that needs to be drawn
- `onSyringeSelect: (size) => void` - Callback when syringe is selected

**State**:
- `availableSizes: array` - [1, 2, 5, 10, 20, 50] ml options
- `recommendedSize: number` - System-suggested size
- `selectedSize: number` - User-selected size

**Logic**:
- Recommend smallest syringe that accommodates volume + 20% buffer
- Allow user override with validation
- Warning for volumes exceeding largest syringe

### SyringeVisual Component
**Purpose**: Provides visual representation of selected syringe with volume indication

**Props**:
- `syringeSize: number` - Selected syringe capacity
- `fillVolume: number` - Volume to be drawn
- `unit: string` - Volume unit (ml)

**Features**:
- SVG-based syringe illustration
- Proportional fill indication
- Appropriate measurement markings
- Responsive sizing for mobile

### AdministrationLog Component
**Purpose**: Handles medication logging and history display

**Props**:
- `medicationData: object` - Complete medication information for logging

**State**:
- `administrationHistory: array` - List of logged administrations
- `isLogging: boolean` - Loading state during save

**Data Structure**:
```javascript
{
  id: timestamp,
  drugName: string,
  neatDose: string,
  dilution: string,
  administeredDose: string,
  volume: string,
  syringeSize: number,
  timestamp: Date,
  dateString: string
}
```

## Data Models

### Drug Model
```javascript
{
  id: string,
  name: string,
  commonName?: string,
  neatDose?: {
    amount: number,
    unit: string,
    volume: number,
    volumeUnit: string
  },
  category?: string,
  isCustom: boolean
}
```

### Calculation State Model
```javascript
{
  selectedDrug: Drug,
  neatDose: {
    amount: number,
    unit: string,
    volume: number,
    volumeUnit: string
  },
  dilution?: {
    diluent: string,
    volume: number,
    volumeUnit: string
  },
  finalConcentration: {
    amount: number,
    unit: string,
    volume: number,
    volumeUnit: string
  },
  desiredDose: {
    amount: number,
    unit: string
  },
  calculatedVolume: {
    amount: number,
    unit: string
  },
  selectedSyringe: number
}
```

## Error Handling

### Input Validation
- Numeric validation for all dose and volume inputs
- Unit consistency checking between neat dose and desired dose
- Range validation (positive numbers only)
- Format validation for dose strings (e.g., "10mg/1ml")

### Calculation Errors
- Division by zero protection
- Overflow/underflow handling for very large or small numbers
- Precision rounding for display (2 decimal places)
- Warning messages for unusual calculations

### Storage Errors
- localStorage availability checking
- Quota exceeded handling with cleanup options
- Data corruption recovery with validation
- Graceful degradation when storage fails

### API Integration Errors
- Network timeout handling (5-second timeout)
- Fallback to local database when API unavailable
- Rate limiting respect
- Invalid response handling

## Testing Strategy

### Unit Testing
- Calculation functions with edge cases
- Input validation logic
- Local storage operations
- Drug search and filtering

### Integration Testing
- Complete dosage calculation workflow
- Drug selection to administration logging
- Cross-component state management
- Local storage persistence

### Mobile Testing
- iPhone viewport testing (375px, 414px widths)
- Touch interaction testing
- Orientation change handling
- Performance on mobile Safari

### Accessibility Testing
- Screen reader compatibility
- Touch target sizing (minimum 44px)
- Color contrast compliance
- Keyboard navigation support

## Mobile Optimization

### Responsive Design
- Mobile-first Tailwind CSS approach
- Flexible grid layouts using CSS Grid and Flexbox
- Touch-friendly button sizing (minimum 44px tap targets)
- Optimized typography scaling

### Performance
- Code splitting for faster initial load
- Image optimization for syringe visuals
- Minimal JavaScript bundle size
- Efficient re-rendering with React.memo

### User Experience
- Single-hand operation consideration
- Thumb-friendly navigation zones
- Clear visual hierarchy
- Immediate feedback for all interactions

### PWA Features
- Offline functionality through static generation
- App-like experience when embedded
- Fast loading through Next.js optimization
- Local data persistence

## Security and Privacy

### Data Protection
- No external data transmission (except optional API calls)
- Local storage encryption consideration
- No patient identifiable information storage
- Secure API communication (HTTPS only)

### Input Sanitization
- XSS prevention through React's built-in protection
- Input validation and sanitization
- Safe JSON parsing with error handling
- SQL injection prevention (not applicable - no database)