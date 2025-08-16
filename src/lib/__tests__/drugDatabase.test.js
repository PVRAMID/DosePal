import { describe, it, expect, beforeEach, vi } from 'vitest';
import drugDatabase from '../drugDatabase.js';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
global.localStorage = localStorageMock;

describe('DrugDatabase', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
    
    // Reset custom drugs
    drugDatabase.customDrugs = [];
  });

  describe('Data Integrity', () => {
    it('should load common drugs from JSON file', () => {
      const allDrugs = drugDatabase.getAllDrugs();
      expect(allDrugs.length).toBeGreaterThan(0);
      
      // Check that each drug has required properties
      allDrugs.forEach(drug => {
        expect(drug).toHaveProperty('id');
        expect(drug).toHaveProperty('name');
        expect(drug).toHaveProperty('neatDose');
        expect(drug.neatDose).toHaveProperty('amount');
        expect(drug.neatDose).toHaveProperty('unit');
        expect(drug.neatDose).toHaveProperty('volume');
        expect(drug.neatDose).toHaveProperty('volumeUnit');
      });
    });

    it('should have valid neat dose data for all drugs', () => {
      const allDrugs = drugDatabase.getAllDrugs();
      
      allDrugs.forEach(drug => {
        expect(typeof drug.neatDose.amount).toBe('number');
        expect(drug.neatDose.amount).toBeGreaterThan(0);
        expect(typeof drug.neatDose.unit).toBe('string');
        expect(drug.neatDose.unit.length).toBeGreaterThan(0);
        expect(typeof drug.neatDose.volume).toBe('number');
        expect(drug.neatDose.volume).toBeGreaterThan(0);
        expect(typeof drug.neatDose.volumeUnit).toBe('string');
        expect(drug.neatDose.volumeUnit.length).toBeGreaterThan(0);
      });
    });

    it('should have unique IDs for all drugs', () => {
      const allDrugs = drugDatabase.getAllDrugs();
      const ids = allDrugs.map(drug => drug.id);
      const uniqueIds = new Set(ids);
      
      expect(uniqueIds.size).toBe(ids.length);
    });
  });

  describe('Levenshtein Distance', () => {
    it('should calculate correct edit distance', () => {
      expect(drugDatabase.levenshteinDistance('', '')).toBe(0);
      expect(drugDatabase.levenshteinDistance('a', '')).toBe(1);
      expect(drugDatabase.levenshteinDistance('', 'a')).toBe(1);
      expect(drugDatabase.levenshteinDistance('abc', 'abc')).toBe(0);
      expect(drugDatabase.levenshteinDistance('abc', 'ab')).toBe(1);
      expect(drugDatabase.levenshteinDistance('abc', 'axc')).toBe(1);
      expect(drugDatabase.levenshteinDistance('morphine', 'morfine')).toBe(1);
    });
  });

  describe('Match Score Calculation', () => {
    const testDrug = {
      id: 'test-drug',
      name: 'Morphine',
      commonName: 'Morphine Sulfate',
      neatDose: { amount: 10, unit: 'mg', volume: 1, volumeUnit: 'ml' }
    };

    it('should return -1 for empty search term', () => {
      expect(drugDatabase.calculateMatchScore(testDrug, '')).toBe(-1);
      expect(drugDatabase.calculateMatchScore(testDrug, null)).toBe(-1);
      expect(drugDatabase.calculateMatchScore(testDrug, undefined)).toBe(-1);
    });

    it('should return 0 for exact matches', () => {
      expect(drugDatabase.calculateMatchScore(testDrug, 'Morphine')).toBe(0);
      expect(drugDatabase.calculateMatchScore(testDrug, 'morphine')).toBe(0);
      expect(drugDatabase.calculateMatchScore(testDrug, 'Morphine Sulfate')).toBe(0);
    });

    it('should return 1 for starts-with matches', () => {
      expect(drugDatabase.calculateMatchScore(testDrug, 'Morph')).toBe(1);
      expect(drugDatabase.calculateMatchScore(testDrug, 'morph')).toBe(1);
    });

    it('should return 2 for contains matches', () => {
      expect(drugDatabase.calculateMatchScore(testDrug, 'orph')).toBe(2);
      expect(drugDatabase.calculateMatchScore(testDrug, 'phine')).toBe(2);
    });

    it('should return fuzzy match scores for similar terms', () => {
      const score = drugDatabase.calculateMatchScore(testDrug, 'morfine');
      expect(score).toBeGreaterThan(10);
      expect(score).toBeLessThan(20);
    });

    it('should return -1 for very different terms', () => {
      expect(drugDatabase.calculateMatchScore(testDrug, 'completely different')).toBe(-1);
    });
  });

  describe('Drug Search', () => {
    it('should return empty array for empty search term', () => {
      expect(drugDatabase.searchDrugs('')).toEqual([]);
      expect(drugDatabase.searchDrugs(null)).toEqual([]);
      expect(drugDatabase.searchDrugs(undefined)).toEqual([]);
    });

    it('should find exact matches', () => {
      const results = drugDatabase.searchDrugs('Morphine');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].name.toLowerCase()).toBe('morphine');
    });

    it('should find partial matches', () => {
      const results = drugDatabase.searchDrugs('morph');
      expect(results.length).toBeGreaterThan(0);
      expect(results.some(drug => drug.name.toLowerCase().includes('morph'))).toBe(true);
    });

    it('should find matches by common name', () => {
      const results = drugDatabase.searchDrugs('epinephrine');
      expect(results.length).toBeGreaterThan(0);
      expect(results.some(drug => 
        drug.commonName && drug.commonName.toLowerCase().includes('epinephrine')
      )).toBe(true);
    });

    it('should limit results to maxResults parameter', () => {
      const results = drugDatabase.searchDrugs('a', 3);
      expect(results.length).toBeLessThanOrEqual(3);
    });

    it('should sort results by relevance', () => {
      const results = drugDatabase.searchDrugs('morph');
      if (results.length > 1) {
        // First result should be more relevant (exact or starts-with match)
        const firstScore = drugDatabase.calculateMatchScore(results[0], 'morph');
        const secondScore = drugDatabase.calculateMatchScore(results[1], 'morph');
        expect(firstScore).toBeLessThanOrEqual(secondScore);
      }
    });
  });

  describe('Category Filtering', () => {
    it('should filter drugs by category', () => {
      const analgesics = drugDatabase.filterByCategory('Analgesic');
      expect(analgesics.length).toBeGreaterThan(0);
      analgesics.forEach(drug => {
        expect(drug.category.toLowerCase()).toBe('analgesic');
      });
    });

    it('should be case insensitive', () => {
      const results1 = drugDatabase.filterByCategory('analgesic');
      const results2 = drugDatabase.filterByCategory('ANALGESIC');
      expect(results1.length).toBe(results2.length);
    });

    it('should return empty array for non-existent category', () => {
      const results = drugDatabase.filterByCategory('NonExistentCategory');
      expect(results).toEqual([]);
    });
  });

  describe('Drug Retrieval', () => {
    it('should get drug by ID', () => {
      const allDrugs = drugDatabase.getAllDrugs();
      if (allDrugs.length > 0) {
        const firstDrug = allDrugs[0];
        const retrieved = drugDatabase.getDrugById(firstDrug.id);
        expect(retrieved).toEqual(firstDrug);
      }
    });

    it('should return null for non-existent ID', () => {
      const result = drugDatabase.getDrugById('non-existent-id');
      expect(result).toBeNull();
    });
  });

  describe('Custom Drug Management', () => {
    it('should add custom drug with generated ID', () => {
      const drugData = {
        name: 'Custom Drug',
        neatDose: { amount: 5, unit: 'mg', volume: 1, volumeUnit: 'ml' },
        category: 'Custom'
      };

      const customDrug = drugDatabase.addCustomDrug(drugData);
      
      expect(customDrug.id).toMatch(/^custom-/);
      expect(customDrug.isCustom).toBe(true);
      expect(customDrug.name).toBe('Custom Drug');
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'customDrugs', 
        expect.stringContaining('Custom Drug')
      );
    });

    it('should remove custom drug', () => {
      const drugData = {
        name: 'Custom Drug',
        neatDose: { amount: 5, unit: 'mg', volume: 1, volumeUnit: 'ml' }
      };

      const customDrug = drugDatabase.addCustomDrug(drugData);
      const removed = drugDatabase.removeCustomDrug(customDrug.id);
      
      expect(removed).toBe(true);
      expect(drugDatabase.getDrugById(customDrug.id)).toBeNull();
    });

    it('should return false when removing non-existent custom drug', () => {
      const removed = drugDatabase.removeCustomDrug('non-existent-id');
      expect(removed).toBe(false);
    });

    it('should load custom drugs from localStorage', () => {
      const customDrugsData = JSON.stringify([
        {
          id: 'custom-test',
          name: 'Test Drug',
          isCustom: true,
          neatDose: { amount: 1, unit: 'mg', volume: 1, volumeUnit: 'ml' }
        }
      ]);
      
      localStorageMock.getItem.mockReturnValue(customDrugsData);
      
      // Create new instance to test loading
      const testDatabase = new (drugDatabase.constructor)();
      expect(testDatabase.customDrugs.length).toBe(1);
      expect(testDatabase.customDrugs[0].name).toBe('Test Drug');
    });

    it('should handle localStorage errors gracefully', () => {
      localStorageMock.getItem.mockImplementation(() => {
        throw new Error('Storage error');
      });
      
      // Should not throw and should return empty array
      const testDatabase = new (drugDatabase.constructor)();
      expect(testDatabase.customDrugs).toEqual([]);
    });
  });

  describe('Categories', () => {
    it('should return all available categories', () => {
      const categories = drugDatabase.getCategories();
      expect(Array.isArray(categories)).toBe(true);
      expect(categories.length).toBeGreaterThan(0);
      
      // Should be sorted
      const sortedCategories = [...categories].sort();
      expect(categories).toEqual(sortedCategories);
    });

    it('should return unique categories only', () => {
      const categories = drugDatabase.getCategories();
      const uniqueCategories = new Set(categories);
      expect(categories.length).toBe(uniqueCategories.size);
    });
  });

  describe('Integration with Custom Drugs', () => {
    it('should include custom drugs in search results', () => {
      const customDrug = drugDatabase.addCustomDrug({
        name: 'Custom Search Drug',
        neatDose: { amount: 1, unit: 'mg', volume: 1, volumeUnit: 'ml' }
      });

      const results = drugDatabase.searchDrugs('Custom Search');
      expect(results.some(drug => drug.id === customDrug.id)).toBe(true);
    });

    it('should include custom drugs in category filtering', () => {
      const customDrug = drugDatabase.addCustomDrug({
        name: 'Custom Category Drug',
        category: 'CustomCategory',
        neatDose: { amount: 1, unit: 'mg', volume: 1, volumeUnit: 'ml' }
      });

      const results = drugDatabase.filterByCategory('CustomCategory');
      expect(results.some(drug => drug.id === customDrug.id)).toBe(true);
    });

    it('should include custom categories in getCategories', () => {
      drugDatabase.addCustomDrug({
        name: 'Custom Category Drug',
        category: 'UniqueCustomCategory',
        neatDose: { amount: 1, unit: 'mg', volume: 1, volumeUnit: 'ml' }
      });

      const categories = drugDatabase.getCategories();
      expect(categories).toContain('UniqueCustomCategory');
    });
  });
});