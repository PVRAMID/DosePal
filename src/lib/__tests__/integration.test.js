/**
 * Integration tests for calculation and validation utilities working together
 */

import { describe, it, expect } from 'vitest';
import {
  calculateFinalConcentration,
  calculateVolumeToAdminister,
  formatVolume,
  validateCalculatedVolume
} from '../calculations.js';
import {
  parseDoseFormat,
  validateDoseObject,
  validateUnitCompatibility
} from '../validation.js';

describe('Integration Tests', () => {
  it('should handle complete dosage calculation workflow', () => {
    // Step 1: Parse neat dose format
    const neatDoseString = '10mg/1ml';
    const neatDose = parseDoseFormat(neatDoseString);
    
    expect(neatDose).toEqual({
      amount: 10,
      unit: 'mg',
      volume: 1,
      volumeUnit: 'ml'
    });

    // Step 2: Validate the dose object
    const validatedDose = validateDoseObject(neatDose);
    expect(validatedDose).toEqual(neatDose);

    // Step 3: Calculate final concentration with dilution
    const dilution = { volume: 9, volumeUnit: 'ml' };
    const finalConcentration = calculateFinalConcentration(neatDose, dilution);
    
    expect(finalConcentration).toEqual({
      amount: 10,
      unit: 'mg',
      volume: 10, // 1ml + 9ml dilution
      volumeUnit: 'ml'
    });

    // Step 4: Calculate volume to administer
    const desiredDose = { amount: 2.5, unit: 'mg' };
    
    // Verify unit compatibility
    expect(validateUnitCompatibility(desiredDose.unit, finalConcentration.unit)).toBe(true);
    
    const volumeToAdminister = calculateVolumeToAdminister(desiredDose, finalConcentration);
    expect(volumeToAdminister.amount).toBe(2.5); // 2.5mg / (10mg/10ml) = 2.5ml

    // Step 5: Validate and format the result
    const volumeValidation = validateCalculatedVolume(volumeToAdminister.amount);
    expect(volumeValidation.isValid).toBe(true);
    
    const formattedVolume = formatVolume(volumeToAdminister.amount, volumeToAdminister.unit);
    expect(formattedVolume).toBe('2.5 ml');
  });

  it('should handle workflow without dilution', () => {
    // Parse neat dose
    const neatDose = parseDoseFormat('5mg/2ml');
    
    // Calculate final concentration (no dilution)
    const finalConcentration = calculateFinalConcentration(neatDose);
    expect(finalConcentration).toEqual(neatDose);

    // Calculate volume for desired dose
    const desiredDose = { amount: 2.5, unit: 'mg' };
    const volumeToAdminister = calculateVolumeToAdminister(desiredDose, finalConcentration);
    
    expect(volumeToAdminister.amount).toBe(1); // 2.5mg / (5mg/2ml) = 1ml
  });

  it('should handle error cases in workflow', () => {
    // Invalid dose format should fail early
    expect(() => parseDoseFormat('invalid')).toThrow('Invalid dose format');

    // Unit mismatch should fail at calculation step
    const neatDose = { amount: 10, unit: 'mg', volume: 1, volumeUnit: 'ml' };
    const finalConcentration = calculateFinalConcentration(neatDose);
    const desiredDose = { amount: 5, unit: 'g' }; // Different unit

    expect(() => calculateVolumeToAdminister(desiredDose, finalConcentration)).toThrow('units must match');
  });

  it('should handle edge cases with very small doses', () => {
    const neatDose = parseDoseFormat('0.1mg/1ml');
    const finalConcentration = calculateFinalConcentration(neatDose);
    const desiredDose = { amount: 0.05, unit: 'mg' };
    
    const volumeToAdminister = calculateVolumeToAdminister(desiredDose, finalConcentration);
    expect(volumeToAdminister.amount).toBe(0.5);
    
    const volumeValidation = validateCalculatedVolume(volumeToAdminister.amount);
    expect(volumeValidation.isValid).toBe(true);
    expect(volumeValidation.warning).toContain('Very small volume');
  });

  it('should handle edge cases with large volumes', () => {
    const neatDose = parseDoseFormat('1mg/10ml');
    const finalConcentration = calculateFinalConcentration(neatDose);
    const desiredDose = { amount: 6, unit: 'mg' };
    
    const volumeToAdminister = calculateVolumeToAdminister(desiredDose, finalConcentration);
    expect(volumeToAdminister.amount).toBe(60);
    
    const volumeValidation = validateCalculatedVolume(volumeToAdminister.amount);
    expect(volumeValidation.isValid).toBe(true);
    expect(volumeValidation.warning).toContain('exceeds largest standard syringe');
  });
});