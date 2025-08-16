/**
 * Input validation utilities for medical dosage calculator
 */

/**
 * Parse dose format string (e.g., "10mg/1ml", "5mg/2ml")
 * @param {string} doseString - Dose in format "amount+unit/volume+unit"
 * @returns {Object} - {amount: number, unit: string, volume: number, volumeUnit: string}
 */
export function parseDoseFormat(doseString) {
  if (typeof doseString !== 'string' || !doseString.trim()) {
    throw new Error('Dose format must be a non-empty string');
  }

  // Regular expression to match formats like "10mg/1ml", "5.5mg/2ml", etc.
  const doseRegex = /^(\d+(?:\.\d+)?)\s*([a-zA-Z]+)\s*\/\s*(\d+(?:\.\d+)?)\s*([a-zA-Z]+)$/;
  const match = doseString.trim().match(doseRegex);

  if (!match) {
    throw new Error('Invalid dose format. Expected format: "10mg/1ml"');
  }

  const [, amountStr, unit, volumeStr, volumeUnit] = match;
  const amount = parseFloat(amountStr);
  const volume = parseFloat(volumeStr);

  if (isNaN(amount) || isNaN(volume)) {
    throw new Error('Dose amounts must be valid numbers');
  }

  if (amount <= 0 || volume <= 0) {
    throw new Error('Dose amounts must be positive numbers');
  }

  return {
    amount,
    unit: unit.toLowerCase(),
    volume,
    volumeUnit: volumeUnit.toLowerCase()
  };
}

/**
 * Validate numeric input
 * @param {any} value - Value to validate
 * @param {string} fieldName - Name of the field for error messages
 * @param {Object} options - {min?: number, max?: number, allowZero?: boolean}
 * @returns {number} - Validated number
 */
export function validateNumericInput(value, fieldName = 'Value', options = {}) {
  const { min, max, allowZero = false } = options;

  if (value === null || value === undefined || value === '') {
    throw new Error(`${fieldName} is required`);
  }

  const numValue = typeof value === 'string' ? parseFloat(value) : value;

  if (isNaN(numValue) || !isFinite(numValue)) {
    throw new Error(`${fieldName} must be a valid number`);
  }

  if (!allowZero && numValue <= 0) {
    throw new Error(`${fieldName} must be positive`);
  }

  if (allowZero && numValue < 0) {
    throw new Error(`${fieldName} cannot be negative`);
  }

  if (typeof min === 'number' && numValue < min) {
    throw new Error(`${fieldName} must be at least ${min}`);
  }

  if (typeof max === 'number' && numValue > max) {
    throw new Error(`${fieldName} cannot exceed ${max}`);
  }

  return numValue;
}

/**
 * Validate dose object structure
 * @param {Object} dose - Dose object to validate
 * @returns {Object} - Validated dose object
 */
export function validateDoseObject(dose) {
  if (!dose || typeof dose !== 'object') {
    throw new Error('Dose must be an object');
  }

  const { amount, unit, volume, volumeUnit } = dose;

  const validatedAmount = validateNumericInput(amount, 'Dose amount');
  const validatedVolume = validateNumericInput(volume, 'Dose volume');

  if (!unit || typeof unit !== 'string' || !unit.trim()) {
    throw new Error('Dose unit is required and must be a string');
  }

  if (!volumeUnit || typeof volumeUnit !== 'string' || !volumeUnit.trim()) {
    throw new Error('Volume unit is required and must be a string');
  }

  return {
    amount: validatedAmount,
    unit: unit.trim().toLowerCase(),
    volume: validatedVolume,
    volumeUnit: volumeUnit.trim().toLowerCase()
  };
}

/**
 * Validate unit compatibility
 * @param {string} unit1 - First unit
 * @param {string} unit2 - Second unit
 * @returns {boolean} - Whether units are compatible
 */
export function validateUnitCompatibility(unit1, unit2) {
  if (!unit1 || !unit2 || typeof unit1 !== 'string' || typeof unit2 !== 'string') {
    return false;
  }

  const normalizedUnit1 = unit1.toLowerCase().trim();
  const normalizedUnit2 = unit2.toLowerCase().trim();

  // Define unit groups that are compatible
  const massUnits = ['mg', 'g', 'kg', 'mcg', 'μg'];
  const volumeUnits = ['ml', 'l', 'cc'];
  const unitUnits = ['units', 'iu', 'u'];

  const isUnit1Mass = massUnits.includes(normalizedUnit1);
  const isUnit2Mass = massUnits.includes(normalizedUnit2);
  const isUnit1Volume = volumeUnits.includes(normalizedUnit1);
  const isUnit2Volume = volumeUnits.includes(normalizedUnit2);
  const isUnit1Unit = unitUnits.includes(normalizedUnit1);
  const isUnit2Unit = unitUnits.includes(normalizedUnit2);

  return (isUnit1Mass && isUnit2Mass) || 
         (isUnit1Volume && isUnit2Volume) || 
         (isUnit1Unit && isUnit2Unit);
}

/**
 * Sanitize string input
 * @param {string} input - Input string to sanitize
 * @param {number} maxLength - Maximum allowed length
 * @returns {string} - Sanitized string
 */
export function sanitizeStringInput(input, maxLength = 100) {
  if (typeof input !== 'string') {
    return '';
  }

  return input
    .trim()
    .slice(0, maxLength)
    .replace(/[<>]/g, ''); // Remove potential HTML characters
}