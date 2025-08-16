import { useState, useEffect, useRef, useCallback } from 'react';
import drugDatabase from '../lib/drugDatabase';

/**
 * DrugSelector component with predictive search functionality
 * Handles drug name input with debounced search, dropdown suggestions,
 * keyboard navigation, and custom drug entry
 */
export default function DrugSelector({ onDrugSelect, selectedDrug }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const inputRef = useRef(null);
  const dropdownRef = useRef(null);
  const debounceRef = useRef(null);

  // Debounced search function
  const debouncedSearch = useCallback((term) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      if (term.trim().length > 0) {
        setIsLoading(true);
        const results = drugDatabase.searchDrugs(term, 8);
        setSuggestions(results);
        setIsDropdownOpen(true);
        setSelectedIndex(-1);
        setIsLoading(false);
      } else {
        setSuggestions([]);
        setIsDropdownOpen(false);
        setSelectedIndex(-1);
      }
    }, 300);
  }, []);

  // Handle input change
  const handleInputChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setIsCustomMode(false);
    debouncedSearch(value);
  };

  // Handle drug selection
  const handleDrugSelect = (drug) => {
    setSearchTerm(drug.name);
    setIsDropdownOpen(false);
    setSelectedIndex(-1);
    setIsCustomMode(false);
    onDrugSelect(drug);
  };

  // Handle custom drug entry
  const handleCustomDrug = () => {
    if (searchTerm.trim().length > 0) {
      const customDrug = {
        id: `temp-custom-${Date.now()}`,
        name: searchTerm.trim(),
        isCustom: true,
        neatDose: null // Will be entered manually
      };
      setIsDropdownOpen(false);
      setIsCustomMode(true);
      onDrugSelect(customDrug);
    }
  };

  // Handle keyboard navigation
  const handleKeyDown = (e) => {
    if (!isDropdownOpen) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > -1 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex === suggestions.length) {
          // Custom drug option selected
          handleCustomDrug();
        } else if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          // Suggestion selected
          handleDrugSelect(suggestions[selectedIndex]);
        }
        break;
      case 'Escape':
        setIsDropdownOpen(false);
        setSelectedIndex(-1);
        inputRef.current?.blur();
        break;
    }
  };

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
        setSelectedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Update search term when selectedDrug changes externally
  useEffect(() => {
    if (selectedDrug && selectedDrug.name !== searchTerm) {
      setSearchTerm(selectedDrug.name);
    }
  }, [selectedDrug]);

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  return (
    <div className="relative w-full" ref={dropdownRef}>
      {/* Input Field */}
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={searchTerm}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (suggestions.length > 0) {
              setIsDropdownOpen(true);
            }
          }}
          placeholder="Search for a drug name..."
          className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg 
                     focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200
                     bg-white shadow-sm transition-all duration-200
                     min-h-[48px] touch-manipulation"
          autoComplete="off"
          autoCapitalize="words"
        />
        
        {/* Loading indicator */}
        {isLoading && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
          </div>
        )}

        {/* Selected drug indicator */}
        {selectedDrug && !isDropdownOpen && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          </div>
        )}
      </div>

      {/* Dropdown Suggestions */}
      {isDropdownOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-64 overflow-y-auto">
          {suggestions.length > 0 ? (
            <>
              {/* Drug suggestions */}
              {suggestions.map((drug, index) => (
                <button
                  key={drug.id}
                  onClick={() => handleDrugSelect(drug)}
                  className={`w-full px-4 py-3 text-left hover:bg-blue-50 focus:bg-blue-50 
                             focus:outline-none transition-colors duration-150 min-h-[48px]
                             ${selectedIndex === index ? 'bg-blue-100' : ''}
                             ${index === 0 ? 'rounded-t-lg' : ''}
                             border-b border-gray-100 last:border-b-0`}
                >
                  <div className="flex flex-col">
                    <span className="font-medium text-gray-900">{drug.name}</span>
                    {drug.commonName && (
                      <span className="text-sm text-gray-600">({drug.commonName})</span>
                    )}
                    {drug.neatDose && (
                      <span className="text-sm text-blue-600">
                        {drug.neatDose.amount}{drug.neatDose.unit}/{drug.neatDose.volume}{drug.neatDose.volumeUnit}
                      </span>
                    )}
                    {drug.category && (
                      <span className="text-xs text-gray-500 uppercase tracking-wide">
                        {drug.category}
                      </span>
                    )}
                  </div>
                </button>
              ))}
              
              {/* Custom drug option */}
              {searchTerm.trim().length > 0 && (
                <button
                  onClick={handleCustomDrug}
                  className={`w-full px-4 py-3 text-left hover:bg-green-50 focus:bg-green-50 
                             focus:outline-none transition-colors duration-150 min-h-[48px]
                             ${selectedIndex === suggestions.length ? 'bg-green-100' : ''}
                             border-t-2 border-green-200 rounded-b-lg`}
                >
                  <div className="flex items-center">
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center mr-3">
                      <span className="text-white text-sm font-bold">+</span>
                    </div>
                    <div>
                      <span className="font-medium text-green-700">
                        Add "{searchTerm}" as custom drug
                      </span>
                      <div className="text-sm text-green-600">
                        You'll need to enter the dose manually
                      </div>
                    </div>
                  </div>
                </button>
              )}
            </>
          ) : (
            /* No results */
            <div className="px-4 py-6 text-center text-gray-500">
              <div className="text-lg mb-2">No drugs found</div>
              {searchTerm.trim().length > 0 && (
                <button
                  onClick={handleCustomDrug}
                  className="inline-flex items-center px-4 py-2 bg-green-500 text-white 
                           rounded-lg hover:bg-green-600 focus:outline-none focus:ring-2 
                           focus:ring-green-200 transition-colors duration-200 min-h-[44px]"
                >
                  <span className="mr-2">+</span>
                  Add "{searchTerm}" as custom drug
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Selected Drug Info */}
      {selectedDrug && !isDropdownOpen && (
        <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="font-medium text-blue-900">{selectedDrug.name}</h3>
              {selectedDrug.commonName && (
                <p className="text-sm text-blue-700">({selectedDrug.commonName})</p>
              )}
              {selectedDrug.neatDose && (
                <p className="text-sm text-blue-600 mt-1">
                  Neat dose: {selectedDrug.neatDose.amount}{selectedDrug.neatDose.unit}/
                  {selectedDrug.neatDose.volume}{selectedDrug.neatDose.volumeUnit}
                </p>
              )}
              {selectedDrug.isCustom && (
                <p className="text-sm text-orange-600 mt-1">
                  Custom drug - dose needs to be entered manually
                </p>
              )}
            </div>
            <button
              onClick={() => {
                setSearchTerm('');
                setSuggestions([]);
                setIsDropdownOpen(false);
                setSelectedIndex(-1);
                setIsCustomMode(false);
                onDrugSelect(null);
              }}
              className="ml-3 p-2 text-blue-600 hover:text-blue-800 focus:outline-none 
                       focus:ring-2 focus:ring-blue-200 rounded-full min-w-[44px] min-h-[44px]
                       flex items-center justify-center"
              aria-label="Clear selection"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}