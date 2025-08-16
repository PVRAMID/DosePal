/**
 * Unit tests for calculation utilities
 */

import { describe, it, expect } from 'vitest';
import {
  calculateFinalConcentration,
  calculateVolumeToAdminister,
  calculateConcentrationPerUnit,
  formatVolume,
  validateCalculatedVolume
} from '../calculations.js';

describe('calculateFinalConcentration', () => {
  it('should return neat concentration when no dilution is provided', () => {
    const neatDose = {
      amount: 10,
      unit: 'mg',
      volume: 1,
      volumeUnit: 'ml'
    };

    const result = calculateFinalConcentration(neatDose);

    expect(result).toEqual({
      amount: 10,
      unit: 'mg',
      volume: 1,
      volumeUnit: 'ml'
    });
  });

  it('should calculate diluted concentration correctly', () => {
    const neatDose = {
      amount: 10,
      unit: 'mg',
      volume: 1,
      volumeUnit: 'ml'
    };
    const dilution = {
      volume: 9,
      volumeUnit: 'ml'
    };

    const result = calculateFinalConcentration(neatDose, dilution);

    expect(result).toEqual({
      amount: 10,
      unit: 'mg',
      volume: 10, // 1ml + 9ml dilution
      volumeUnit: 'ml'
    });
  });

  it('should throw error for invalid neat dose', () => {
    expect(() => calculateFinalConcentration(null)).toThrow('Invalid neat dose');
    expect(() => calculateFinalConcentration({})).toThrow('Invalid neat dose');
    expect(() => calculateFinalConcentration({ amount: 'invalid' })).toThrow('Invalid neat dose');
  });

  it('should throw error for negative amounts', () => {
    const invalidDose = {
      amount: -10,
      unit: 'mg',
      volume: 1,
      volumeUnit: 'ml'
    };

    expect(() => calculateFinalConcentration(invalidDose)).toThrow('must be positive');
  });

  it('should throw error for zero volume', () => {
    const invalidDose = {
      amount: 10,
      unit: 'mg',
      volume: 0,
      volumeUnit: 'ml'
    };

    expect(() => calculateFinalConcentration(invalidDose)).toThrow('must be positive');
  });

  it('should handle edge case with very small numbers', () => {
    const neatDose = {
      amount: 0.001,
      unit: 'mg',
      volume: 0.1,
      volumeUnit: 'ml'
    };

    const result = calculateFinalConcentration(neatDose);
    expect(result.amount).toBe(0.001);
    expect(result.volume).toBe(0.1);
  });
});

describe('calculateVolumeToAdminister', () => {
  it('should calculate volume correctly for simple case', () => {
    const desiredDose = {
      amount: 5,
      unit: 'mg'
    };
    const concentration = {
      amount: 10,
      unit: 'mg',
      volume: 2,
      volumeUnit: 'ml'
    };

    const result = calculateVolumeToAdminister(desiredDose, concentration);

    expect(result).toEqual({
      amount: 1, // 5mg / (10mg/2ml) = 1ml
      unit: 'ml'
    });
  });

  it('should round result to 2 decimal places', () => {
    const desiredDose = {
      amount: 7,
      unit: 'mg'
    };
    const concentration = {
      amount: 10,
      unit: 'mg',
      volume: 3,
      volumeUnit: 'ml'
    };

    const result = calculateVolumeToAdminister(desiredDose, concentration);

    expect(result.amount).toBe(2.1); // 7 / (10/3) = 2.1
  });

  it('should throw error for mismatched units', () => {
    const desiredDose = {
      amount: 5,
      unit: 'mg'
    };
    const concentration = {
      amount: 10,
      unit: 'g', // Different unit
      volume: 2,
      volumeUnit: 'ml'
    };

    expect(() => calculateVolumeToAdminister(desiredDose, concentration)).toThrow('units must match');
  });

  it('should throw error for division by zero', () => {
    const desiredDose = {
      amount: 5,
      unit: 'mg'
    };
    const concentration = {
      amount: 0, // Zero concentration
      unit: 'mg',
      volume: 2,
      volumeUnit: 'ml'
    };

    expect(() => calculateVolumeToAdminister(desiredDose, concentration)).toThrow('Division by zero');
  });

  it('should throw error for invalid inputs', () => {
    const validDose = { amount: 5, unit: 'mg' };
    const validConcentration = { amount: 10, unit: 'mg', volume: 2, volumeUnit: 'ml' };

    expect(() => calculateVolumeToAdminister(null, validConcentration)).toThrow('Invalid desired dose');
    expect(() => calculateVolumeToAdminister(validDose, null)).toThrow('Invalid concentration');
    expect(() => calculateVolumeToAdminister({ amount: -5, unit: 'mg' }, validConcentration)).toThrow('must be positive');
  });

  it('should handle very precise calculations', () => {
    const desiredDose = {
      amount: 2.5,
      unit: 'mg'
    };
    const concentration = {
      amount: 1.25,
      unit: 'mg',
      volume: 0.5,
      volumeUnit: 'ml'
    };

    const result = calculateVolumeToAdminister(desiredDose, concentration);
    expect(result.amount).toBe(1); // 2.5 / (1.25/0.5) = 1
  });

  it('should throw error for unusually large calculated volumes', () => {
    const desiredDose = {
      amount: 5000,
      unit: 'mg'
    };
    const concentration = {
      amount: 1,
      unit: 'mg',
      volume: 1,
      volumeUnit: 'ml'
    };

    expect(() => calculateVolumeToAdminister(desiredDose, concentration)).toThrow('unusually large');
  });

  it('should throw error for very small calculated volumes', () => {
    const desiredDose = {
      amount: 0.001,
      unit: 'mg'
    };
    const concentration = {
      amount: 10,
      unit: 'mg',
      volume: 1,
      volumeUnit: 'ml'
    };

    expect(() => calculateVolumeToAdminister(desiredDose, concentration)).toThrow('too small to measure');
  });
});

describe('calculateConcentrationPerUnit', () => {
  it('should calculate concentration per unit correctly', () => {
    const concentration = {
      amount: 10,
      unit: 'mg',
      volume: 2,
      volumeUnit: 'ml'
    };

    const result = calculateConcentrationPerUnit(concentration);
    expect(result).toBe(5); // 10mg / 2ml = 5mg/ml
  });

  it('should handle decimal results', () => {
    const concentration = {
      amount: 10,
      unit: 'mg',
      volume: 3,
      volumeUnit: 'ml'
    };

    const result = calculateConcentrationPerUnit(concentration);
    expect(result).toBeCloseTo(3.333333333333333);
  });

  it('should throw error for invalid concentration', () => {
    expect(() => calculateConcentrationPerUnit(null)).toThrow('Invalid concentration');
    expect(() => calculateConcentrationPerUnit({})).toThrow('Invalid concentration');
  });

  it('should throw error for zero volume', () => {
    const invalidConcentration = {
      amount: 10,
      unit: 'mg',
      volume: 0,
      volumeUnit: 'ml'
    };

    expect(() => calculateConcentrationPerUnit(invalidConcentration)).toThrow('Volume must be positive');
  });
});
de
scribe('formatVolume', () => {
  it('should format volumes with appropriate precision', () => {
    expect(formatVolume(1.234, 'ml')).toBe('1.23 ml');
    expect(formatVolume(12.345, 'ml')).toBe('12.3 ml');
    expect(formatVolume(0.123, 'ml')).toBe('0.123 ml');
  });

  it('should handle invalid inputs', () => {
    expect(formatVolume(NaN, 'ml')).toBe('0 ml');
    expect(formatVolume('invalid', 'ml')).toBe('0 ml');
  });

  it('should use default unit', () => {
    expect(formatVolume(1.5)).toBe('1.5 ml');
  });
});

describe('validateCalculatedVolume', () => {
  it('should validate normal volumes', () => {
    const result = validateCalculatedVolume(5);
    expect(result.isValid).toBe(true);
    expect(result.warning).toBeUndefined();
  });

  it('should warn for large volumes', () => {
    const result = validateCalculatedVolume(60);
    expect(result.isValid).toBe(true);
    expect(result.warning).toContain('exceeds largest standard syringe');
  });

  it('should warn for very small volumes', () => {
    const result = validateCalculatedVolume(0.05);
    expect(result.isValid).toBe(true);
    expect(result.warning).toContain('Very small volume');
  });

  it('should reject invalid volumes', () => {
    expect(validateCalculatedVolume(0).isValid).toBe(false);
    expect(validateCalculatedVolume(-5).isValid).toBe(false);
    expect(validateCalculatedVolume(NaN).isValid).toBe(false);
  });
});