# Implementation Plan

- [x] 1. Set up Next.js project structure and mobile optimization
  - Initialize Next.js 14 project with App Router
  - Configure Tailwind CSS for mobile-first design
  - Set up iPhone viewport meta tags and PWA configuration
  - Create mobile-optimized layout component with proper touch targets
  - _Requirements: 8.1, 8.2, 8.4_

- [x] 2. Create core calculation utilities and validation
  - Implement dosage calculation functions (concentration, volume calculations)
  - Create input validation utilities for dose formats and numeric inputs
  - Write unit tests for calculation accuracy and edge cases
  - Add error handling for division by zero and invalid inputs
  - _Requirements: 2.2, 2.3, 2.4, 4.3, 4.4_

- [x] 3. Implement local storage management system
  - Create localStorage wrapper with JSON serialization
  - Implement data persistence for medication history
  - Add error handling for storage quota and availability
  - Create data cleanup utilities for storage management
  - Write tests for storage operations and error scenarios
  - _Requirements: 7.2, 7.4, 9.1, 9.2, 9.4_

- [x] 4. Build common drugs database and search functionality
  - Create JSON database of common medications with neat doses
  - Implement fuzzy search algorithm for drug name matching
  - Create drug filtering and suggestion logic
  - Add support for custom drug entry
  - Write tests for search functionality and data integrity
  - _Requirements: 1.2, 1.3, 1.7_

- [x] 5. Develop DrugSelector component with predictive search
  - Create drug name input field with debounced search
  - Implement dropdown suggestions with keyboard navigation
  - Add custom drug entry option with validation
  - Integrate auto-population of neat dose when drug is selected
  - Style component for mobile touch interaction
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.7_

- [ ] 6. Create DoseCalculator component for neat dose input
  - Build neat drug dose input with format validation (e.g., "10mg/1ml")
  - Implement dilution calculator with diluent selection
  - Add real-time concentration calculation display
  - Create override functionality for auto-populated doses
  - Add input validation and error messaging
  - _Requirements: 2.1, 2.2, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4_

- [ ] 7. Implement VolumeCalculator for dose administration
  - Create desired dose input field with unit validation
  - Implement volume calculation based on final concentration
  - Add real-time calculation updates as inputs change
  - Display calculated volume prominently with proper formatting
  - Include error handling for invalid calculations
  - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [ ] 8. Build SyringeSelector with intelligent recommendations
  - Create syringe size selection interface (1ml, 2ml, 5ml, 10ml, 20ml, 50ml)
  - Implement recommendation algorithm based on calculated volume
  - Add user override capability with validation
  - Include warnings for volumes exceeding syringe capacity
  - Style for mobile-friendly selection
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [ ] 9. Develop SyringeVisual component for visual representation
  - Create SVG-based syringe illustrations for each size
  - Implement proportional fill visualization based on volume
  - Add appropriate measurement markings for each syringe size
  - Ensure responsive sizing for iPhone screens
  - Update visual in real-time as volume changes
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [ ] 10. Create AdministrationLog component and logging system
  - Build "Administer" button with confirmation dialog
  - Implement medication logging with timestamp and dose details
  - Create history view displaying recent administrations
  - Add chronological sorting and data formatting
  - Integrate with local storage for persistence
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

- [ ] 11. Implement optional API integration for drug database
  - Create API service for external drug database queries
  - Add fallback logic when API is unavailable
  - Implement caching for API responses
  - Add timeout handling and error recovery
  - Ensure graceful degradation to local database
  - _Requirements: 1.5, 1.6, 1.7_

- [ ] 12. Build main calculator page with state management
  - Create main page component integrating all calculator components
  - Implement React Context for global state management
  - Add workflow progression from drug selection to administration
  - Create responsive layout optimized for iPhone screens
  - Add loading states and user feedback
  - _Requirements: 8.1, 8.2, 8.3_

- [ ] 13. Create history page for medication log viewing
  - Build dedicated history page with navigation
  - Implement filtering and search within medication history
  - Add export functionality for medication records
  - Create responsive table/list view for mobile
  - Add data management options (clear history, etc.)
  - _Requirements: 7.4, 7.5_

- [ ] 14. Implement comprehensive error handling and validation
  - Add form validation for all input fields
  - Create user-friendly error messages and warnings
  - Implement error boundaries for component failures
  - Add validation for calculation edge cases
  - Create fallback UI for error states
  - _Requirements: 2.3, 4.4, 5.5_

- [ ] 15. Add mobile-specific optimizations and PWA features
  - Optimize touch interactions and gesture handling
  - Implement orientation change handling
  - Add iOS Safari specific optimizations
  - Configure static export for iDevice embedding
  - Test and optimize performance for mobile devices
  - _Requirements: 8.1, 8.2, 8.3, 8.5_

- [ ] 16. Create comprehensive test suite
  - Write unit tests for all calculation functions
  - Add integration tests for component interactions
  - Create end-to-end tests for complete workflows
  - Test mobile responsiveness and touch interactions
  - Add accessibility testing for screen readers
  - _Requirements: All requirements validation_

- [ ] 17. Final integration and mobile testing
  - Integrate all components into complete application
  - Test complete workflow from drug selection to logging
  - Verify offline functionality and data persistence
  - Test on actual iPhone devices and Safari browser
  - Optimize bundle size and loading performance
  - _Requirements: 8.5, 9.1, 9.2, 9.3_