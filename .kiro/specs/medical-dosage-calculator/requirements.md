# Requirements Document

## Introduction

A mobile-optimized web application for iPhone that helps healthcare professionals calculate medication dosages safely and accurately. The application will handle neat drug doses, dilutions, and provide visual guidance with syringe recommendations while maintaining a local log of administered medications for reference.

## Requirements

### Requirement 1

**User Story:** As a healthcare professional, I want to select or input drug names with predictive assistance, so that I can quickly identify medications and potentially auto-populate dosage information.

#### Acceptance Criteria

1. WHEN the user opens the application THEN the system SHALL display a drug name input field with predictive search
2. WHEN the user types a drug name THEN the system SHALL show matching suggestions from a predefined list of common medications
3. WHEN a drug is selected from suggestions THEN the system SHALL attempt to auto-populate the neat drug dose if known
4. WHEN the user selects "Custom Drug" option THEN the system SHALL allow manual entry of drug name and dose
5. IF a public API is available THEN the system SHALL query it for drug information and dosage data
6. WHEN API data is retrieved THEN the system SHALL populate neat dose information automatically where available
7. WHEN no API or data is available THEN the system SHALL fall back to manual input

### Requirement 2

**User Story:** As a healthcare professional, I want to input neat drug dose information, so that I can establish the baseline concentration for dosage calculations.

#### Acceptance Criteria

1. WHEN a drug is selected THEN the system SHALL display the neat drug dose field
2. WHEN the user enters a neat drug dose THEN the system SHALL accept formats like "10mg/1ml" or "5mg/2ml"
3. WHEN the user enters an invalid format THEN the system SHALL display a clear error message
4. WHEN the neat drug dose is entered THEN the system SHALL validate that both dose amount and volume are positive numbers
5. IF the drug was auto-populated THEN the system SHALL allow the user to override the suggested neat dose

### Requirement 3

**User Story:** As a healthcare professional, I want to add dilution information, so that I can calculate dosages based on the final diluted concentration.

#### Acceptance Criteria

1. WHEN the user has entered a neat drug dose THEN the system SHALL provide an option to add dilution
2. WHEN the user adds dilution THEN the system SHALL allow selection of diluent type (Sodium Chloride, Water for Injection, etc.)
3. WHEN the user specifies dilution volume THEN the system SHALL calculate the final concentration automatically
4. WHEN dilution is added THEN the system SHALL display the resulting concentration clearly (e.g., "10mg/10ml solution")
5. IF no dilution is specified THEN the system SHALL use the neat drug dose for calculations

### Requirement 4

**User Story:** As a healthcare professional, I want to specify the desired dose to administer, so that I can determine the correct volume to draw up.

#### Acceptance Criteria

1. WHEN the drug concentration is established THEN the system SHALL provide an input field for desired dose
2. WHEN the user enters a desired dose THEN the system SHALL accept numeric values with appropriate units
3. WHEN the desired dose is entered THEN the system SHALL calculate the required volume automatically
4. WHEN the calculation is complete THEN the system SHALL display the volume to administer prominently

### Requirement 5

**User Story:** As a healthcare professional, I want syringe size recommendations, so that I can select the most appropriate syringe for accurate measurement.

#### Acceptance Criteria

1. WHEN the volume to administer is calculated THEN the system SHALL suggest an appropriate syringe size
2. WHEN suggesting syringe size THEN the system SHALL choose from available sizes (1ml, 2ml, 5ml, 10ml, 20ml, 50ml)
3. WHEN a syringe is suggested THEN the system SHALL allow the user to override the selection
4. WHEN selecting syringe size THEN the system SHALL ensure the volume to administer fits within the selected syringe capacity
5. IF the volume exceeds the largest syringe THEN the system SHALL warn the user and suggest multiple draws

### Requirement 6

**User Story:** As a healthcare professional, I want to see a visual representation of the syringe, so that I can better understand the volume to draw up.

#### Acceptance Criteria

1. WHEN a syringe size is selected THEN the system SHALL display a visual representation of that syringe
2. WHEN displaying the syringe THEN the system SHALL show the volume to be drawn as a filled portion
3. WHEN the syringe is displayed THEN the system SHALL include measurement markings appropriate to the syringe size
4. WHEN the volume changes THEN the system SHALL update the visual representation in real-time

### Requirement 7

**User Story:** As a healthcare professional, I want to log administered medications, so that I can maintain a record for reference and safety.

#### Acceptance Criteria

1. WHEN the dosage calculation is complete THEN the system SHALL provide an "Administer" button
2. WHEN the user clicks "Administer" THEN the system SHALL log the date, time, drug name, dose, and volume
3. WHEN a medication is logged THEN the system SHALL store the information locally on the device
4. WHEN the user wants to view history THEN the system SHALL display a list of recent administrations
5. WHEN viewing the log THEN the system SHALL show entries in reverse chronological order

### Requirement 8

**User Story:** As a healthcare professional using an iPhone, I want the application to be optimized for mobile use, so that I can use it effectively in clinical settings.

#### Acceptance Criteria

1. WHEN the application loads THEN the system SHALL display properly on iPhone screen sizes
2. WHEN the user interacts with the interface THEN the system SHALL provide touch-friendly controls
3. WHEN the user rotates the device THEN the system SHALL maintain usability in both orientations
4. WHEN the user zooms THEN the system SHALL maintain readability and functionality
5. WHEN the application is embedded in an iDevice view THEN the system SHALL function without external dependencies

### Requirement 9

**User Story:** As a healthcare professional, I want all data stored locally, so that the application works without internet connectivity and maintains patient privacy.

#### Acceptance Criteria

1. WHEN the application is used THEN the system SHALL store all data locally on the device
2. WHEN the device is offline THEN the system SHALL maintain full functionality
3. WHEN data is stored THEN the system SHALL not transmit any information to external servers
4. WHEN the application is closed and reopened THEN the system SHALL retain the medication log
5. IF local storage is full THEN the system SHALL provide options to manage stored data