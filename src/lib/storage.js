/**
 * Local Storage Management System
 * Provides safe localStorage operations with JSON serialization,
 * error handling, and data cleanup utilities
 */

const STORAGE_KEYS = {
  MEDICATION_HISTORY: 'medical_dosage_calculator_history',
  APP_SETTINGS: 'medical_dosage_calculator_settings'
};

const MAX_HISTORY_ENTRIES = 100;
const STORAGE_VERSION = '1.0';

/**
 * Check if localStorage is available and functional
 * @returns {boolean} True if localStorage is available
 */
function isStorageAvailable() {
  try {
    const testKey = '__storage_test__';
    localStorage.setItem(testKey, 'test');
    localStorage.removeItem(testKey);
    return true;
  } catch (error) {
    console.warn('localStorage is not available:', error.message);
    return false;
  }
}

/**
 * Get remaining storage quota (approximate)
 * @returns {number} Approximate remaining storage in bytes
 */
function getStorageQuota() {
  if (!isStorageAvailable()) return 0;
  
  try {
    // Estimate current usage
    let currentUsage = 0;
    for (let key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        currentUsage += localStorage[key].length + key.length;
      }
    }
    
    // Most browsers allow ~5-10MB, we'll use 5MB as conservative estimate
    const estimatedLimit = 5 * 1024 * 1024; // 5MB in bytes
    return Math.max(0, estimatedLimit - currentUsage);
  } catch (error) {
    console.warn('Could not estimate storage quota:', error.message);
    return 0;
  }
}

/**
 * Safely store data in localStorage with JSON serialization
 * @param {string} key - Storage key
 * @param {any} data - Data to store
 * @returns {boolean} True if storage was successful
 */
function setItem(key, data) {
  if (!isStorageAvailable()) {
    console.error('localStorage is not available');
    return false;
  }

  try {
    const serializedData = JSON.stringify({
      version: STORAGE_VERSION,
      timestamp: Date.now(),
      data: data
    });
    
    localStorage.setItem(key, serializedData);
    return true;
  } catch (error) {
    if (error.name === 'QuotaExceededError') {
      console.error('Storage quota exceeded. Attempting cleanup...');
      // Attempt cleanup and retry
      if (cleanupOldEntries() && getStorageQuota() > serializedData.length) {
        try {
          localStorage.setItem(key, serializedData);
          return true;
        } catch (retryError) {
          console.error('Storage failed even after cleanup:', retryError.message);
        }
      }
    } else {
      console.error('Failed to store data:', error.message);
    }
    return false;
  }
}/**
 *
 Safely retrieve data from localStorage with JSON deserialization
 * @param {string} key - Storage key
 * @param {any} defaultValue - Default value if key doesn't exist
 * @returns {any} Retrieved data or default value
 */
function getItem(key, defaultValue = null) {
  if (!isStorageAvailable()) {
    return defaultValue;
  }

  try {
    const item = localStorage.getItem(key);
    if (item === null) {
      return defaultValue;
    }

    const parsed = JSON.parse(item);
    
    // Validate data structure
    if (!parsed || typeof parsed !== 'object' || !parsed.hasOwnProperty('data')) {
      console.warn(`Invalid data structure for key ${key}, returning default`);
      return defaultValue;
    }

    // Check version compatibility (for future migrations)
    if (parsed.version !== STORAGE_VERSION) {
      console.warn(`Version mismatch for key ${key}, may need migration`);
    }

    return parsed.data;
  } catch (error) {
    console.error(`Failed to retrieve data for key ${key}:`, error.message);
    return defaultValue;
  }
}

/**
 * Remove item from localStorage
 * @param {string} key - Storage key to remove
 * @returns {boolean} True if removal was successful
 */
function removeItem(key) {
  if (!isStorageAvailable()) {
    return false;
  }

  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Failed to remove key ${key}:`, error.message);
    return false;
  }
}

/**
 * Clear all application data from localStorage
 * @returns {boolean} True if clearing was successful
 */
function clearAllData() {
  if (!isStorageAvailable()) {
    return false;
  }

  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
    return true;
  } catch (error) {
    console.error('Failed to clear application data:', error.message);
    return false;
  }
}

/**
 * Get medication history from localStorage
 * @returns {Array} Array of medication history entries
 */
function getMedicationHistory() {
  const history = getItem(STORAGE_KEYS.MEDICATION_HISTORY, []);
  
  // Ensure it's an array and validate entries
  if (!Array.isArray(history)) {
    console.warn('Medication history is not an array, resetting to empty');
    return [];
  }

  // Validate and filter valid entries
  return history.filter(entry => {
    return entry && 
           typeof entry === 'object' && 
           entry.id && 
           entry.drugName && 
           entry.timestamp;
  });
}

/**
 * Add medication entry to history
 * @param {Object} medicationEntry - Medication data to store
 * @returns {boolean} True if storage was successful
 */
function addMedicationEntry(medicationEntry) {
  if (!medicationEntry || typeof medicationEntry !== 'object') {
    console.error('Invalid medication entry provided');
    return false;
  }

  // Validate required fields
  const requiredFields = ['drugName', 'neatDose', 'administeredDose', 'volume'];
  for (const field of requiredFields) {
    if (!medicationEntry[field]) {
      console.error(`Missing required field: ${field}`);
      return false;
    }
  }

  const history = getMedicationHistory();
  
  // Create entry with metadata
  const entry = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    dateString: new Date().toLocaleString(),
    ...medicationEntry
  };

  // Add to beginning of array (most recent first)
  history.unshift(entry);

  // Limit history size
  if (history.length > MAX_HISTORY_ENTRIES) {
    history.splice(MAX_HISTORY_ENTRIES);
  }

  return setItem(STORAGE_KEYS.MEDICATION_HISTORY, history);
}/**

 * Remove specific medication entry from history
 * @param {number|string} entryId - ID of entry to remove
 * @returns {boolean} True if removal was successful
 */
function removeMedicationEntry(entryId) {
  const history = getMedicationHistory();
  const filteredHistory = history.filter(entry => entry.id !== entryId);
  
  if (filteredHistory.length === history.length) {
    console.warn(`Entry with ID ${entryId} not found`);
    return false;
  }

  return setItem(STORAGE_KEYS.MEDICATION_HISTORY, filteredHistory);
}

/**
 * Clean up old medication entries to free storage space
 * @param {number} maxEntries - Maximum entries to keep (default: MAX_HISTORY_ENTRIES / 2)
 * @returns {boolean} True if cleanup was successful
 */
function cleanupOldEntries(maxEntries = Math.floor(MAX_HISTORY_ENTRIES / 2)) {
  const history = getMedicationHistory();
  
  if (history.length <= maxEntries) {
    return true; // Nothing to clean up
  }

  // Keep only the most recent entries
  const cleanedHistory = history.slice(0, maxEntries);
  const success = setItem(STORAGE_KEYS.MEDICATION_HISTORY, cleanedHistory);
  
  if (success) {
    console.log(`Cleaned up ${history.length - maxEntries} old medication entries`);
  }
  
  return success;
}

/**
 * Get storage statistics and health information
 * @returns {Object} Storage statistics
 */
function getStorageStats() {
  const stats = {
    available: isStorageAvailable(),
    medicationHistoryCount: 0,
    estimatedUsage: 0,
    remainingQuota: 0,
    version: STORAGE_VERSION
  };

  if (!stats.available) {
    return stats;
  }

  try {
    const history = getMedicationHistory();
    stats.medicationHistoryCount = history.length;
    
    // Calculate estimated usage
    let totalUsage = 0;
    Object.values(STORAGE_KEYS).forEach(key => {
      const item = localStorage.getItem(key);
      if (item) {
        totalUsage += item.length + key.length;
      }
    });
    
    stats.estimatedUsage = totalUsage;
    stats.remainingQuota = getStorageQuota();
  } catch (error) {
    console.error('Error calculating storage stats:', error.message);
  }

  return stats;
}

/**
 * Export medication history as JSON string
 * @returns {string|null} JSON string of medication history or null if error
 */
function exportMedicationHistory() {
  try {
    const history = getMedicationHistory();
    return JSON.stringify({
      exportDate: new Date().toISOString(),
      version: STORAGE_VERSION,
      entries: history
    }, null, 2);
  } catch (error) {
    console.error('Failed to export medication history:', error.message);
    return null;
  }
}

/**
 * Import medication history from JSON string
 * @param {string} jsonData - JSON string containing medication history
 * @param {boolean} append - Whether to append to existing history (default: false)
 * @returns {boolean} True if import was successful
 */
function importMedicationHistory(jsonData, append = false) {
  try {
    const importData = JSON.parse(jsonData);
    
    if (!importData.entries || !Array.isArray(importData.entries)) {
      console.error('Invalid import data format');
      return false;
    }

    let newHistory = importData.entries;
    
    if (append) {
      const existingHistory = getMedicationHistory();
      newHistory = [...newHistory, ...existingHistory];
    }

    // Limit to max entries
    if (newHistory.length > MAX_HISTORY_ENTRIES) {
      newHistory = newHistory.slice(0, MAX_HISTORY_ENTRIES);
    }

    return setItem(STORAGE_KEYS.MEDICATION_HISTORY, newHistory);
  } catch (error) {
    console.error('Failed to import medication history:', error.message);
    return false;
  }
}

// Export all functions
export {
  // Core storage operations
  isStorageAvailable,
  getStorageQuota,
  setItem,
  getItem,
  removeItem,
  clearAllData,
  
  // Medication history specific
  getMedicationHistory,
  addMedicationEntry,
  removeMedicationEntry,
  cleanupOldEntries,
  
  // Utilities
  getStorageStats,
  exportMedicationHistory,
  importMedicationHistory,
  
  // Constants
  STORAGE_KEYS,
  MAX_HISTORY_ENTRIES
};