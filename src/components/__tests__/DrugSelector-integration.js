/**
 * DrugSelector Integration Example
 * Shows how the DrugSelector component integrates with the application
 */

import { useState } from 'react';
import DrugSelector from '../DrugSelector';

/**
 * Example parent component showing DrugSelector integration
 */
function MedicalCalculatorPage() {
  const [selectedDrug, setSelectedDrug] = useState(null);
  const [calculationStep, setCalculationStep] = useState('drug-selection');

  const handleDrugSelect = (drug) => {
    setSelectedDrug(drug);
    if (drug) {
      setCalculationStep('dose-calculation');
    } else {
      setCalculationStep('drug-selection');
    }
  };

  return (
    <div className="max-w-md mx-auto p-4 bg-white">
      <h1 className="text-2xl font-bold mb-6 text-center">
        Medical Dosage Calculator
      </h1>

      {/* Step 1: Drug Selection */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-3">
          1. Select Drug
        </h2>
        <DrugSelector
          onDrugSelect={handleDrugSelect}
          selectedDrug={selectedDrug}
        />
      </div>

      {/* Step 2: Show next steps when drug is selected */}
      {selectedDrug && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <h3 className="font-semibold text-green-800 mb-2">
            Drug Selected: {selectedDrug.name}
          </h3>
          
          {selectedDrug.neatDose ? (
            <p className="text-green-700 text-sm">
              Neat dose auto-populated: {selectedDrug.neatDose.amount}
              {selectedDrug.neatDose.unit}/{selectedDrug.neatDose.volume}
              {selectedDrug.neatDose.volumeUnit}
            </p>
          ) : (
            <p className="text-orange-700 text-sm">
              Custom drug - you'll need to enter the neat dose manually
            </p>
          )}
          
          <div className="mt-3">
            <p className="text-sm text-gray-600">
              Next: Configure dose and dilution →
            </p>
          </div>
        </div>
      )}

      {/* Placeholder for next components */}
      {calculationStep === 'dose-calculation' && (
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-3">
            2. Configure Dose
          </h2>
          <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
            <p className="text-gray-600 text-sm">
              DoseCalculator component will be implemented next
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default MedicalCalculatorPage;

/**
 * Usage Examples and Test Cases
 */

// Example 1: Basic usage
const basicUsage = `
<DrugSelector
  onDrugSelect={(drug) => console.log('Selected:', drug)}
  selectedDrug={null}
/>
`;

// Example 2: With pre-selected drug
const preSelectedUsage = `
<DrugSelector
  onDrugSelect={handleDrugSelect}
  selectedDrug={{
    id: 'morphine-10mg-1ml',
    name: 'Morphine',
    neatDose: { amount: 10, unit: 'mg', volume: 1, volumeUnit: 'ml' }
  }}
/>
`;

// Example 3: Handling custom drugs
const customDrugHandler = `
const handleDrugSelect = (drug) => {
  if (drug?.isCustom) {
    // Handle custom drug - user needs to enter dose manually
    console.log('Custom drug selected:', drug.name);
    // Show dose input form
  } else if (drug?.neatDose) {
    // Handle standard drug with auto-populated dose
    console.log('Standard drug selected:', drug.name, drug.neatDose);
    // Auto-populate dose fields
  }
};
`;

export {
  MedicalCalculatorPage,
  basicUsage,
  preSelectedUsage,
  customDrugHandler
};