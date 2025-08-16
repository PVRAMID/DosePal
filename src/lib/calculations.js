/**
 * Core calculation utilities for medical dosage calculations
 */

/**
 * Calculate final concentration after dilution
 * @param {Object} neatDose - {amount: number, unit: string, volume: number, volumeUnit: string}
 * @param {Object} dilution - {volume: number, volumeUnit: string} or null
 * @returns {Object} - {amount: number, unit: string, volume: number, volumeUnit: string}
 */
export function calculateFinalConcentration(neatDose, dilution = null) {
  if (!neatDose || typeof neatDose.amount !== 'number' || typeof neatDose.volume !== 'number') {
    throw new Error('Invalid neat dose: amount and volume must be numbers');
  }

  if (neatDose.amount <= 0 || neatDose.volume <= 0) {
    throw new Error('Neat dose amount and volume must be positive numbers');
  }

  // If no dilution, return the neat concentration
  if (!dilution || !dilution.volume || dilution.volume <= 0) {
    return {
      amount: neatDose.amount,
      unit: neatDose.unit,
      volume: neatDose.volume,
      volumeUnit: neatDose.volumeUnit
    };
  }

  // Ensure volume units match (assume ml for now)
  const totalVolume = neatDose.volume + dilution.volume;
  
  if (totalVolume <= 0) {
    throw new Error('Total volume must be positive');
  }

  return {
    amount: neatDose.amount,
    unit: neatDose.unit,
    volume: totalVolume,
    volumeUnit: neatDose.volumeUnit
  };
}

/**
 * Calculate volume to administer based on desired dose and concentration
 * @param {Object} desiredDose - {amount: number, unit: string}
 * @param {Object} concentration - {amount: number, unit: string, volume: number, volumeUnit: string}
 * @returns {Object} - {amount: number, unit: string}
 */
export function calculateVolumeToAdminister(desiredDose, concentration) {
  if (!desiredDose || typeof desiredDose.amount !== 'number') {
    throw new Error('Invalid desired dose: amount must be a number');
  }

  if (!concentration || typeof concentration.amount !== 'number' || typeof concentration.volume !== 'number') {
    throw new Error('Invalid concentration: amount and volume must be numbers');
  }

  if (desiredDose.amount <= 0) {
    throw new Error('Desired dose must be positive');
  }

  if (concentration.amount <= 0 || concentration.volume <= 0) {
    throw new Error('Concentration amount and volume must be positive');
  }

  // Check unit compatibility (simplified - assume same units for now)
  if (desiredDose.unit !== concentration.unit) {
    throw new Error('Dose and concentration units must match');
  }

  // Calculate: Volume = (desired dose) / (concentration per unit volume)
  const concentrationPerUnitVolume = concentration.amount / concentration.volume;
  
  if (concentrationPerUnitVolume === 0) {
    throw new Error('Division by zero: concentration cannot be zero');
  }

  const volumeToAdminister = desiredDose.amount / concentrationPerUnitVolume;

  const roundedVolume = Math.round(volumeToAdminister * 100) / 100; // Round to 2 decimal places
  
  // Additional validation for extreme values
  if (roundedVolume > 1000) {
    throw new Error('Calculated volume is unusually large. Please verify inputs.');
  }
  
  if (roundedVolume < 0.01) {
    throw new Error('Calculated volume is too small to measure accurately.');
  }

  return {
    amount: roundedVolume,
    unit: concentration.volumeUnit
  };
}

/**
 * Calculate concentration per unit volume
 * @param {Object} concentration - {amount: number, unit: string, volume: number, volumeUnit: string}
 * @returns {number} - concentration per unit volume
 */
export function calculateConcentrationPerUnit(concentration) {
  if (!concentration || typeof concentration.amount !== 'number' || typeof concentration.volume !== 'number') {
    throw new Error('Invalid concentration: amount and volume must be numbers');
  }

  if (concentration.volume <= 0) {
    throw new Error('Volume must be positive');
  }

  return concentration.amount / concentration.volume;
}
/**

 * Format volume for display with appropriate precision
 * @param {number} volume - Volume to format
 * @param {string} unit - Volume unit
 * @returns {string} - Formatted volume string
 */
export function formatVolume(volume, unit = 'ml') {
  if (typeof volume !== 'number' || isNaN(volume)) {
    return '0 ' + unit;
  }

  // Use appropriate precision based on volume size
  let precision = 2;
  if (volume >= 10) {
    precision = 1;
  } else if (volume >= 1) {
    precision = 2;
  } else {
    precision = 3;
  }

  return parseFloat(volume.toFixed(precision)) + ' ' + unit;
}

/**
 * Check if calculated volume is within reasonable bounds
 * @param {number} volume - Volume to check
 * @returns {Object} - {isValid: boolean, warning?: string}
 */
export function validateCalculatedVolume(volume) {
  if (typeof volume !== 'number' || isNaN(volume) || volume <= 0) {
    return { isValid: false, warning: 'Invalid volume calculated' };
  }

  if (volume > 50) {
    return { 
      isValid: true, 
      warning: 'Volume exceeds largest standard syringe (50ml). Consider multiple draws.' 
    };
  }

  if (volume < 0.1) {
    return { 
      isValid: true, 
      warning: 'Very small volume - ensure accurate measurement capability.' 
    };
  }

  return { isValid: true };
}