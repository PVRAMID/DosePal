/**
 * Unit tests for validation utilities
 */

import { describe, it, expect } from 'vitest';
import {
  parseDoseFormat,
  validateNumericInput,
  validateDoseObject,
  validateUnitCompatibility,
  sanitizeStringInput
} from '../validation.js';

describe('parseDoseFormat', () => {
  it('should parse valid dose formats correctly', () => {
    const result = parseDoseFormat('10mg/1ml');
    expect(result).toEqual({
      amount: 10,
      unit: 'mg',
      volume: 1,
      volumeUnit: 'ml'
    });
  });

  it('should handle decimal amounts', () => {
    const result = parseDoseFormat('2.5mg/0.5ml');
    expect(result).toEqual({
      amount: 2.5,
      unit: 'mg',
      volume: 0.5,
      volumeUnit: 'ml'
    });
  });

  it('should handle different units', () => {
    const result = parseDoseFormat('100mcg/2ml');
    expect(result).toEqual({
      amount: 100,
      unit: 'mcg',
      volume: 2,
      volumeUnit: 'ml'
    });
  });

  it('should handle whitespace', () => {
    const result = parseDoseFormat(' 10 mg / 1 ml ');
    expect(result).toEqual({
      amount: 10,
      unit: 'mg',
      volume: 1,
      volumeUnit: 'ml'
    });
  });

  it('should normalize units to lowercase', () => {
    const result = parseDoseFormat('10MG/1ML');
    expect(result).toEqual({
      amount: 10,
      unit: 'mg',
      volume: 1,
      volumeUnit: 'ml'
    });
  });

  it('should throw error for invalid formats', () => {
    expect(() => parseDoseFormat('')).toThrow('non-empty string');
    expect(() => parseDoseFormat('invalid')).toThrow('Invalid dose format');
    expect(() => parseDoseFormat('10mg')).toThrow('Invalid dose format');
    expect(() => parseDoseFormat('10/1ml')).toThrow('Invalid dose format');
    expect(() => parseDoseFormat('mg/1ml')).toThrow('Invalid dose format');
  });

  it('should throw error for non-string input', () => {
    expect(() => parseDoseFormat(null)).toThrow('must be a non-empty string');
    expect(() => parseDoseFormat(123)).toThrow('must be a non-empty string');
  });

  it('should throw error for negative amounts', () => {
    expect(() => parseDoseFormat('-10mg/1ml')).toThrow('Invalid dose format');
    expect(() => parseDoseFormat('10mg/-1ml')).toThrow('Invalid dose format');
  });

  it('should throw error for zero amounts', () => {
    expect(() => parseDoseFormat('0mg/1ml')).toThrow('must be positive');
    expect(() => parseDoseFormat('10mg/0ml')).toThrow('must be positive');
  });
});

describe('validateNumericInput', () => {
  it('should validate positive numbers correctly', () => {
    expect(validateNumericInput(10)).toBe(10);
    expect(validateNumericInput(0.5)).toBe(0.5);
    expect(validateNumericInput('15')).toBe(15);
    expect(validateNumericInput('2.5')).toBe(2.5);
  });

  it('should allow zero when allowZero is true', () => {
    expect(validateNumericInput(0, 'Test', { allowZero: true })).toBe(0);
    expect(validateNumericInput('0', 'Test', { allowZero: true })).toBe(0);
  });

  it('should enforce minimum values', () => {
    expect(validateNumericInput(10, 'Test', { min: 5 })).toBe(10);
    expect(() => validateNumericInput(3, 'Test', { min: 5 })).toThrow('must be at least 5');
  });

  it('should enforce maximum values', () => {
    expect(validateNumericInput(8, 'Test', { max: 10 })).toBe(8);
    expect(() => validateNumericInput(15, 'Test', { max: 10 })).toThrow('cannot exceed 10');
  });

  it('should throw error for invalid inputs', () => {
    expect(() => validateNumericInput(null)).toThrow('is required');
    expect(() => validateNumericInput(undefined)).toThrow('is required');
    expect(() => validateNumericInput('')).toThrow('is required');
    expect(() => validateNumericInput('invalid')).toThrow('must be a valid number');
    expect(() => validateNumericInput(NaN)).toThrow('must be a valid number');
    expect(() => validateNumericInput(Infinity)).toThrow('must be a valid number');
  });

  it('should throw error for negative numbers by default', () => {
    expect(() => validateNumericInput(-5)).toThrow('must be positive');
    expect(() => validateNumericInput(0)).toThrow('must be positive');
  });

  it('should allow negative numbers when allowZero is true but still reject negatives', () => {
    expect(() => validateNumericInput(-5, 'Test', { allowZero: true })).toThrow('cannot be negative');
  });

  it('should use custom field names in error messages', () => {
    expect(() => validateNumericInput(null, 'Dose amount')).toThrow('Dose amount is required');
    expect(() => validateNumericInput('invalid', 'Volume')).toThrow('Volume must be a valid number');
  });
});

describe('validateDoseObject', () => {
  it('should validate correct dose objects', () => {
    const dose = {
      amount: 10,
      unit: 'mg',
      volume: 1,
      volumeUnit: 'ml'
    };

    const result = validateDoseObject(dose);
    expect(result).toEqual({
      amount: 10,
      unit: 'mg',
      volume: 1,
      volumeUnit: 'ml'
    });
  });

  it('should normalize units to lowercase', () => {
    const dose = {
      amount: 10,
      unit: 'MG',
      volume: 1,
      volumeUnit: 'ML'
    };

    const result = validateDoseObject(dose);
    expect(result.unit).toBe('mg');
    expect(result.volumeUnit).toBe('ml');
  });

  it('should trim whitespace from units', () => {
    const dose = {
      amount: 10,
      unit: ' mg ',
      volume: 1,
      volumeUnit: ' ml '
    };

    const result = validateDoseObject(dose);
    expect(result.unit).toBe('mg');
    expect(result.volumeUnit).toBe('ml');
  });

  it('should throw error for invalid dose objects', () => {
    expect(() => validateDoseObject(null)).toThrow('Dose must be an object');
    expect(() => validateDoseObject('invalid')).toThrow('Dose must be an object');
  });

  it('should throw error for missing or invalid amounts', () => {
    const invalidDose = { unit: 'mg', volume: 1, volumeUnit: 'ml' };
    expect(() => validateDoseObject(invalidDose)).toThrow('Dose amount is required');

    const negativeAmountDose = { amount: -10, unit: 'mg', volume: 1, volumeUnit: 'ml' };
    expect(() => validateDoseObject(negativeAmountDose)).toThrow('must be positive');
  });

  it('should throw error for missing or invalid units', () => {
    const noUnitDose = { amount: 10, volume: 1, volumeUnit: 'ml' };
    expect(() => validateDoseObject(noUnitDose)).toThrow('Dose unit is required');

    const emptyUnitDose = { amount: 10, unit: '', volume: 1, volumeUnit: 'ml' };
    expect(() => validateDoseObject(emptyUnitDose)).toThrow('Dose unit is required');
  });
});

describe('validateUnitCompatibility', () => {
  it('should return true for compatible mass units', () => {
    expect(validateUnitCompatibility('mg', 'g')).toBe(true);
    expect(validateUnitCompatibility('mcg', 'mg')).toBe(true);
    expect(validateUnitCompatibility('kg', 'g')).toBe(true);
  });

  it('should return true for compatible volume units', () => {
    expect(validateUnitCompatibility('ml', 'l')).toBe(true);
    expect(validateUnitCompatibility('cc', 'ml')).toBe(true);
  });

  it('should return true for compatible unit units', () => {
    expect(validateUnitCompatibility('units', 'iu')).toBe(true);
    expect(validateUnitCompatibility('u', 'units')).toBe(true);
  });

  it('should return false for incompatible units', () => {
    expect(validateUnitCompatibility('mg', 'ml')).toBe(false);
    expect(validateUnitCompatibility('g', 'l')).toBe(false);
    expect(validateUnitCompatibility('units', 'mg')).toBe(false);
  });

  it('should handle case insensitivity', () => {
    expect(validateUnitCompatibility('MG', 'mg')).toBe(true);
    expect(validateUnitCompatibility('ML', 'ml')).toBe(true);
  });

  it('should return false for invalid inputs', () => {
    expect(validateUnitCompatibility(null, 'mg')).toBe(false);
    expect(validateUnitCompatibility('mg', null)).toBe(false);
    expect(validateUnitCompatibility('', 'mg')).toBe(false);
    expect(validateUnitCompatibility(123, 'mg')).toBe(false);
  });
});

describe('sanitizeStringInput', () => {
  it('should trim whitespace', () => {
    expect(sanitizeStringInput('  test  ')).toBe('test');
  });

  it('should limit length', () => {
    const longString = 'a'.repeat(200);
    const result = sanitizeStringInput(longString, 50);
    expect(result.length).toBe(50);
  });

  it('should remove HTML characters', () => {
    expect(sanitizeStringInput('test<script>alert()</script>')).toBe('testscriptalert()/script');
    expect(sanitizeStringInput('test>value')).toBe('testvalue');
  });

  it('should handle non-string inputs', () => {
    expect(sanitizeStringInput(null)).toBe('');
    expect(sanitizeStringInput(undefined)).toBe('');
    expect(sanitizeStringInput(123)).toBe('');
  });

  it('should use default max length', () => {
    const longString = 'a'.repeat(200);
    const result = sanitizeStringInput(longString);
    expect(result.length).toBe(100);
  });
});