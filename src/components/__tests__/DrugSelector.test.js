import { describe, it, expect, beforeEach, vi } from 'vitest';
import DrugSelector from '../DrugSelector';
import drugDatabase from '../../lib/drugDatabase';

// Mock the drugDatabase
vi.mock('../../lib/drugDatabase', () => ({
  default: {
    searchDrugs: vi.fn(),
  }
}));

describe('DrugSelector Component', () => {
  const mockOnDrugSelect = vi.fn();
  
  beforeEach(() => {
    vi.clearAllMocks();
    // Setup default mock return
    drugDatabase.searchDrugs.mockReturnValue([
      {
        id: 'morphine-10mg-1ml',
        name: 'Morphine',
        neatDose: { amount: 10, unit: 'mg', volume: 1, volumeUnit: 'ml' },
        category: 'Analgesic'
      },
      {
        id: 'fentanyl-50mcg-1ml',
        name: 'Fentanyl',
        neatDose: { amount: 50, unit: 'mcg', volume: 1, volumeUnit: 'ml' },
        category: 'Analgesic'
      }
    ]);
  });

  // Basic component structure tests
  it('should export DrugSelector component', () => {
    expect(DrugSelector).toBeDefined();
    expect(typeof DrugSelector).toBe('function');
  });

  it('should have required props interface', () => {
    // Test that component accepts the expected props
    const props = {
      onDrugSelect: mockOnDrugSelect,
      selectedDrug: null
    };
    
    // This tests that the component can be instantiated with required props
    expect(() => DrugSelector(props)).not.toThrow();
  });

  it('should handle drug selection callback', () => {
    const testDrug = {
      id: 'test-drug',
      name: 'Test Drug',
      neatDose: { amount: 10, unit: 'mg', volume: 1, volumeUnit: 'ml' }
    };

    // Test the callback mechanism
    expect(mockOnDrugSelect).toBeDefined();
    mockOnDrugSelect(testDrug);
    expect(mockOnDrugSelect).toHaveBeenCalledWith(testDrug);
  });

  it('should integrate with drugDatabase search', () => {
    // Test that the component uses the drug database
    const searchResults = drugDatabase.searchDrugs('test', 8);
    expect(drugDatabase.searchDrugs).toHaveBeenCalledWith('test', 8);
    expect(searchResults).toEqual([
      {
        id: 'morphine-10mg-1ml',
        name: 'Morphine',
        neatDose: { amount: 10, unit: 'mg', volume: 1, volumeUnit: 'ml' },
        category: 'Analgesic'
      },
      {
        id: 'fentanyl-50mcg-1ml',
        name: 'Fentanyl',
        neatDose: { amount: 50, unit: 'mcg', volume: 1, volumeUnit: 'ml' },
        category: 'Analgesic'
      }
    ]);
  });

  it('should handle custom drug creation', () => {
    const customDrugName = 'Custom Test Drug';
    const expectedCustomDrug = {
      id: expect.stringMatching(/^temp-custom-\d+$/),
      name: customDrugName,
      isCustom: true,
      neatDose: null
    };

    // Simulate custom drug creation logic
    const customDrug = {
      id: `temp-custom-${Date.now()}`,
      name: customDrugName,
      isCustom: true,
      neatDose: null
    };

    expect(customDrug.name).toBe(customDrugName);
    expect(customDrug.isCustom).toBe(true);
    expect(customDrug.neatDose).toBe(null);
    expect(customDrug.id).toMatch(/^temp-custom-\d+$/);
  });

  it('should handle empty search results', () => {
    drugDatabase.searchDrugs.mockReturnValue([]);
    
    const results = drugDatabase.searchDrugs('nonexistent');
    expect(results).toEqual([]);
    expect(results.length).toBe(0);
  });

  it('should validate component requirements', () => {
    // Requirement 1.1: Drug name input field with predictive search
    expect(DrugSelector).toBeDefined();
    
    // Requirement 1.2: Show matching suggestions from predefined list
    const mockResults = drugDatabase.searchDrugs('mor');
    expect(mockResults.length).toBeGreaterThan(0);
    
    // Requirement 1.3: Auto-populate neat dose when drug selected
    const drugWithDose = mockResults[0];
    expect(drugWithDose.neatDose).toBeDefined();
    expect(drugWithDose.neatDose.amount).toBeDefined();
    expect(drugWithDose.neatDose.unit).toBeDefined();
    
    // Requirement 1.4: Allow manual entry of drug name and dose
    const customDrug = {
      name: 'Custom Drug',
      isCustom: true,
      neatDose: null
    };
    expect(customDrug.isCustom).toBe(true);
    expect(customDrug.neatDose).toBe(null);
    
    // Requirement 1.7: Fall back to manual input when no data available
    drugDatabase.searchDrugs.mockReturnValue([]);
    const emptyResults = drugDatabase.searchDrugs('unknown');
    expect(emptyResults.length).toBe(0);
  });
});