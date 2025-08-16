/**
 * Tests for local storage management system
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  isStorageAvailable,
  getStorageQuota,
  setItem,
  getItem,
  removeItem,
  clearAllData,
  getMedicationHistory,
  addMedicationEntry,
  removeMedicationEntry,
  cleanupOldEntries,
  getStorageStats,
  exportMedicationHistory,
  importMedicationHistory,
  STORAGE_KEYS,
  MAX_HISTORY_ENTRIES
} from '../storage.js';

// Mock localStorage
const localStorageMock = {
  store: {},
  getItem: vi.fn((key) => localStorageMock.store[key] || null),
  setItem: vi.fn((key, value) => {
    if (localStorageMock.quotaExceeded) {
      const error = new Error('QuotaExceededError');
      error.name = 'QuotaExceededError';
      throw error;
    }
    localStorageMock.store[key] = value;
  }),
  removeItem: vi.fn((key) => {
    delete localStorageMock.store[key];
  }),
  clear: vi.fn(() => {
    localStorageMock.store = {};
  }),
  quotaExceeded: false
};

// Mock console methods
const consoleMock = {
  warn: vi.fn(),
  error: vi.fn(),
  log: vi.fn()
};

describe('Storage Management System', () => {
  beforeEach(() => {
    // Reset localStorage mock
    localStorageMock.store = {};
    localStorageMock.quotaExceeded = false;
    Object.keys(localStorageMock).forEach(key => {
      if (typeof localStorageMock[key] === 'function') {
        localStorageMock[key].mockClear();
      }
    });

    // Mock global localStorage
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      writable: true
    });

    // Mock console methods
    Object.keys(consoleMock).forEach(method => {
      consoleMock[method].mockClear();
      vi.spyOn(console, method).mockImplementation(consoleMock[method]);
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('isStorageAvailable', () => {
    it('should return true when localStorage is available', () => {
      expect(isStorageAvailable()).toBe(true);
    });

    it('should return false when localStorage throws error', () => {
      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('localStorage not available');
      });
      
      expect(isStorageAvailable()).toBe(false);
      expect(consoleMock.warn).toHaveBeenCalled();
    });

    it('should return false when localStorage is undefined', () => {
      Object.defineProperty(window, 'localStorage', {
        value: undefined,
        writable: true
      });
      
      expect(isStorageAvailable()).toBe(false);
    });
  });

  describe('getStorageQuota', () => {
    it('should return 0 when localStorage is not available', () => {
      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('localStorage not available');
      });
      
      expect(getStorageQuota()).toBe(0);
    });

    it('should return estimated remaining quota', () => {
      localStorageMock.store = {
        'test-key': 'test-value'
      };
      
      const quota = getStorageQuota();
      expect(quota).toBeGreaterThan(0);
      expect(quota).toBeLessThan(5 * 1024 * 1024); // Less than 5MB
    });
  });

  describe('setItem and getItem', () => {
    it('should store and retrieve data correctly', () => {
      const testData = { name: 'test', value: 123 };
      
      expect(setItem('test-key', testData)).toBe(true);
      expect(getItem('test-key')).toEqual(testData);
    });

    it('should return default value when key does not exist', () => {
      const defaultValue = { default: true };
      expect(getItem('non-existent', defaultValue)).toEqual(defaultValue);
    });

    it('should handle JSON serialization errors', () => {
      const circularRef = {};
      circularRef.self = circularRef;
      
      expect(setItem('circular', circularRef)).toBe(false);
      expect(consoleMock.error).toHaveBeenCalled();
    });

    it('should handle quota exceeded error with cleanup', () => {
      // First, add some history entries
      const history = Array.from({ length: 10 }, (_, i) => ({
        id: i,
        drugName: `Drug ${i}`,
        timestamp: new Date().toISOString(),
        neatDose: '10mg/1ml',
        administeredDose: '5mg',
        volume: '0.5ml'
      }));
      
      setItem(STORAGE_KEYS.MEDICATION_HISTORY, history);
      
      // Now simulate quota exceeded
      localStorageMock.quotaExceeded = true;
      
      expect(setItem('new-key', { data: 'test' })).toBe(false);
      expect(consoleMock.error).toHaveBeenCalledWith(
        expect.stringContaining('Storage quota exceeded')
      );
    });

    it('should return false when localStorage is not available', () => {
      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('localStorage not available');
      });
      
      expect(setItem('test', { data: 'test' })).toBe(false);
    });
  });  des
cribe('removeItem and clearAllData', () => {
    it('should remove specific item', () => {
      setItem('test-key', { data: 'test' });
      expect(removeItem('test-key')).toBe(true);
      expect(getItem('test-key')).toBe(null);
    });

    it('should clear all application data', () => {
      setItem(STORAGE_KEYS.MEDICATION_HISTORY, []);
      setItem(STORAGE_KEYS.APP_SETTINGS, {});
      
      expect(clearAllData()).toBe(true);
      expect(getItem(STORAGE_KEYS.MEDICATION_HISTORY)).toBe(null);
      expect(getItem(STORAGE_KEYS.APP_SETTINGS)).toBe(null);
    });

    it('should handle errors when removing items', () => {
      localStorageMock.removeItem.mockImplementation(() => {
        throw new Error('Remove failed');
      });
      
      expect(removeItem('test-key')).toBe(false);
      expect(consoleMock.error).toHaveBeenCalled();
    });
  });

  describe('getMedicationHistory', () => {
    it('should return empty array when no history exists', () => {
      expect(getMedicationHistory()).toEqual([]);
    });

    it('should return valid medication history', () => {
      const history = [
        {
          id: 1,
          drugName: 'Morphine',
          timestamp: '2023-01-01T00:00:00.000Z',
          neatDose: '10mg/1ml',
          administeredDose: '5mg',
          volume: '0.5ml'
        }
      ];
      
      setItem(STORAGE_KEYS.MEDICATION_HISTORY, history);
      expect(getMedicationHistory()).toEqual(history);
    });

    it('should filter out invalid entries', () => {
      const mixedHistory = [
        {
          id: 1,
          drugName: 'Morphine',
          timestamp: '2023-01-01T00:00:00.000Z',
          neatDose: '10mg/1ml'
        },
        { invalid: 'entry' }, // Missing required fields
        null,
        {
          id: 2,
          drugName: 'Fentanyl',
          timestamp: '2023-01-02T00:00:00.000Z',
          neatDose: '50mcg/1ml'
        }
      ];
      
      setItem(STORAGE_KEYS.MEDICATION_HISTORY, mixedHistory);
      const result = getMedicationHistory();
      
      expect(result).toHaveLength(2);
      expect(result[0].drugName).toBe('Morphine');
      expect(result[1].drugName).toBe('Fentanyl');
    });

    it('should reset to empty array if stored data is not an array', () => {
      setItem(STORAGE_KEYS.MEDICATION_HISTORY, { notAnArray: true });
      
      expect(getMedicationHistory()).toEqual([]);
      expect(consoleMock.warn).toHaveBeenCalledWith(
        expect.stringContaining('not an array')
      );
    });
  });

  describe('addMedicationEntry', () => {
    it('should add valid medication entry', () => {
      const entry = {
        drugName: 'Morphine',
        neatDose: '10mg/1ml',
        administeredDose: '5mg',
        volume: '0.5ml',
        syringeSize: 1
      };
      
      expect(addMedicationEntry(entry)).toBe(true);
      
      const history = getMedicationHistory();
      expect(history).toHaveLength(1);
      expect(history[0]).toMatchObject(entry);
      expect(history[0]).toHaveProperty('id');
      expect(history[0]).toHaveProperty('timestamp');
      expect(history[0]).toHaveProperty('dateString');
    });

    it('should reject invalid medication entry', () => {
      expect(addMedicationEntry(null)).toBe(false);
      expect(addMedicationEntry('not an object')).toBe(false);
      expect(addMedicationEntry({})).toBe(false); // Missing required fields
      
      expect(consoleMock.error).toHaveBeenCalledTimes(3);
    });

    it('should reject entry missing required fields', () => {
      const incompleteEntry = {
        drugName: 'Morphine'
        // Missing neatDose, administeredDose, volume
      };
      
      expect(addMedicationEntry(incompleteEntry)).toBe(false);
      expect(consoleMock.error).toHaveBeenCalledWith(
        expect.stringContaining('Missing required field')
      );
    });

    it('should add entries to beginning of history (most recent first)', () => {
      const entry1 = {
        drugName: 'Drug1',
        neatDose: '10mg/1ml',
        administeredDose: '5mg',
        volume: '0.5ml'
      };
      
      const entry2 = {
        drugName: 'Drug2',
        neatDose: '20mg/2ml',
        administeredDose: '10mg',
        volume: '1ml'
      };
      
      addMedicationEntry(entry1);
      addMedicationEntry(entry2);
      
      const history = getMedicationHistory();
      expect(history[0].drugName).toBe('Drug2'); // Most recent first
      expect(history[1].drugName).toBe('Drug1');
    });

    it('should limit history to MAX_HISTORY_ENTRIES', () => {
      // Add more entries than the limit
      for (let i = 0; i < MAX_HISTORY_ENTRIES + 5; i++) {
        addMedicationEntry({
          drugName: `Drug${i}`,
          neatDose: '10mg/1ml',
          administeredDose: '5mg',
          volume: '0.5ml'
        });
      }
      
      const history = getMedicationHistory();
      expect(history).toHaveLength(MAX_HISTORY_ENTRIES);
      
      // Should keep most recent entries
      expect(history[0].drugName).toBe(`Drug${MAX_HISTORY_ENTRIES + 4}`);
    });
  });  describe('
removeMedicationEntry', () => {
    it('should remove specific medication entry', () => {
      const entry = {
        drugName: 'Morphine',
        neatDose: '10mg/1ml',
        administeredDose: '5mg',
        volume: '0.5ml'
      };
      
      addMedicationEntry(entry);
      const history = getMedicationHistory();
      const entryId = history[0].id;
      
      expect(removeMedicationEntry(entryId)).toBe(true);
      expect(getMedicationHistory()).toHaveLength(0);
    });

    it('should return false when entry ID not found', () => {
      expect(removeMedicationEntry(999)).toBe(false);
      expect(consoleMock.warn).toHaveBeenCalledWith(
        expect.stringContaining('Entry with ID 999 not found')
      );
    });
  });

  describe('cleanupOldEntries', () => {
    it('should clean up old entries when history exceeds limit', () => {
      // Add entries
      for (let i = 0; i < 20; i++) {
        addMedicationEntry({
          drugName: `Drug${i}`,
          neatDose: '10mg/1ml',
          administeredDose: '5mg',
          volume: '0.5ml'
        });
      }
      
      expect(cleanupOldEntries(10)).toBe(true);
      
      const history = getMedicationHistory();
      expect(history).toHaveLength(10);
      expect(consoleMock.log).toHaveBeenCalledWith(
        expect.stringContaining('Cleaned up 10 old medication entries')
      );
    });

    it('should return true when no cleanup needed', () => {
      addMedicationEntry({
        drugName: 'Drug1',
        neatDose: '10mg/1ml',
        administeredDose: '5mg',
        volume: '0.5ml'
      });
      
      expect(cleanupOldEntries(10)).toBe(true);
      expect(getMedicationHistory()).toHaveLength(1);
    });
  });

  describe('getStorageStats', () => {
    it('should return storage statistics', () => {
      // Add some test data
      addMedicationEntry({
        drugName: 'Test Drug',
        neatDose: '10mg/1ml',
        administeredDose: '5mg',
        volume: '0.5ml'
      });
      
      const stats = getStorageStats();
      
      expect(stats).toHaveProperty('available', true);
      expect(stats).toHaveProperty('medicationHistoryCount', 1);
      expect(stats).toHaveProperty('estimatedUsage');
      expect(stats).toHaveProperty('remainingQuota');
      expect(stats).toHaveProperty('version');
      expect(stats.estimatedUsage).toBeGreaterThan(0);
    });

    it('should handle unavailable storage', () => {
      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('localStorage not available');
      });
      
      const stats = getStorageStats();
      expect(stats.available).toBe(false);
      expect(stats.medicationHistoryCount).toBe(0);
    });
  });

  describe('exportMedicationHistory', () => {
    it('should export medication history as JSON', () => {
      const entry = {
        drugName: 'Morphine',
        neatDose: '10mg/1ml',
        administeredDose: '5mg',
        volume: '0.5ml'
      };
      
      addMedicationEntry(entry);
      
      const exported = exportMedicationHistory();
      expect(exported).toBeTruthy();
      
      const parsed = JSON.parse(exported);
      expect(parsed).toHaveProperty('exportDate');
      expect(parsed).toHaveProperty('version');
      expect(parsed).toHaveProperty('entries');
      expect(parsed.entries).toHaveLength(1);
      expect(parsed.entries[0]).toMatchObject(entry);
    });

    it('should return null on export error', () => {
      // Mock JSON.stringify to throw error
      const originalStringify = JSON.stringify;
      JSON.stringify = vi.fn(() => {
        throw new Error('Stringify failed');
      });
      
      expect(exportMedicationHistory()).toBe(null);
      expect(consoleMock.error).toHaveBeenCalled();
      
      // Restore original
      JSON.stringify = originalStringify;
    });
  });

  describe('importMedicationHistory', () => {
    it('should import medication history from JSON', () => {
      const importData = {
        exportDate: '2023-01-01T00:00:00.000Z',
        version: '1.0',
        entries: [
          {
            id: 1,
            drugName: 'Imported Drug',
            timestamp: '2023-01-01T00:00:00.000Z',
            neatDose: '10mg/1ml',
            administeredDose: '5mg',
            volume: '0.5ml'
          }
        ]
      };
      
      const jsonString = JSON.stringify(importData);
      expect(importMedicationHistory(jsonString)).toBe(true);
      
      const history = getMedicationHistory();
      expect(history).toHaveLength(1);
      expect(history[0].drugName).toBe('Imported Drug');
    });

    it('should append to existing history when specified', () => {
      // Add existing entry
      addMedicationEntry({
        drugName: 'Existing Drug',
        neatDose: '10mg/1ml',
        administeredDose: '5mg',
        volume: '0.5ml'
      });
      
      const importData = {
        entries: [
          {
            id: 2,
            drugName: 'Imported Drug',
            timestamp: '2023-01-01T00:00:00.000Z',
            neatDose: '20mg/2ml',
            administeredDose: '10mg',
            volume: '1ml'
          }
        ]
      };
      
      const jsonString = JSON.stringify(importData);
      expect(importMedicationHistory(jsonString, true)).toBe(true);
      
      const history = getMedicationHistory();
      expect(history).toHaveLength(2);
    });

    it('should handle invalid JSON data', () => {
      expect(importMedicationHistory('invalid json')).toBe(false);
      expect(consoleMock.error).toHaveBeenCalled();
    });

    it('should handle invalid import data format', () => {
      const invalidData = { notEntries: [] };
      const jsonString = JSON.stringify(invalidData);
      
      expect(importMedicationHistory(jsonString)).toBe(false);
      expect(consoleMock.error).toHaveBeenCalledWith('Invalid import data format');
    });

    it('should limit imported history to MAX_HISTORY_ENTRIES', () => {
      const largeImportData = {
        entries: Array.from({ length: MAX_HISTORY_ENTRIES + 10 }, (_, i) => ({
          id: i,
          drugName: `Drug${i}`,
          timestamp: '2023-01-01T00:00:00.000Z',
          neatDose: '10mg/1ml',
          administeredDose: '5mg',
          volume: '0.5ml'
        }))
      };
      
      const jsonString = JSON.stringify(largeImportData);
      expect(importMedicationHistory(jsonString)).toBe(true);
      
      const history = getMedicationHistory();
      expect(history).toHaveLength(MAX_HISTORY_ENTRIES);
    });
  });
});