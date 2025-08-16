# Medical Dosage Calculator - Core Utilities

This directory contains the core calculation and validation utilities for the medical dosage calculator.

## Files

### calculations.js
Core mathematical functions for dosage calculations:
- `calculateFinalConcentration(neatDose, dilution)` - Calculates final concentration after dilution
- `calculateVolumeToAdminister(desiredDose, concentration)` - Calculates volume needed for desired dose
- `calculateConcentrationPerUnit(concentration)` - Calculates concentration per unit volume

### validation.js
Input validation and sanitization utilities:
- `parseDoseFormat(doseString)` - Parses dose format strings like "10mg/1ml"
- `validateNumericInput(value, fieldName, options)` - Validates numeric inputs with constraints
- `validateDoseObject(dose)` - Validates dose object structure
- `validateUnitCompatibility(unit1, unit2)` - Checks if units are compatible
- `sanitizeStringInput(input, maxLength)` - Sanitizes string inputs

## Error Handling

All functions include comprehensive error handling for:
- Division by zero
- Invalid input types
- Negative values where inappropriate
- Unit mismatches
- Missing required fields

## Testing

Run tests with:
```bash
npm run test
# or
npm run test:run
```

Tests cover:
- Normal operation scenarios
- Edge cases (very small/large numbers)
- Error conditions
- Input validation
- Boundary conditions