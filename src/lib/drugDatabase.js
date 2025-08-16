import commonDrugsData from '../data/commonDrugs.json';

/**
 * Drug database management and search functionality
 */
class DrugDatabase {
    constructor() {
        this.drugs = commonDrugsData;
        this.customDrugs = this.loadCustomDrugs();
    }

    /**
     * Load custom drugs from localStorage
     * @returns {Array} Array of custom drugs
     */
    loadCustomDrugs() {
        try {
            const stored = localStorage.getItem('customDrugs');
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.warn('Failed to load custom drugs:', error);
            return [];
        }
    }

    /**
     * Save custom drugs to localStorage
     */
    saveCustomDrugs() {
        try {
            localStorage.setItem('customDrugs', JSON.stringify(this.customDrugs));
        } catch (error) {
            console.warn('Failed to save custom drugs:', error);
        }
    }

    /**
     * Get all drugs (common + custom)
     * @returns {Array} Combined array of all drugs
     */
    getAllDrugs() {
        return [...this.drugs, ...this.customDrugs];
    }

    /**
     * Calculate Levenshtein distance between two strings
     * @param {string} a - First string
     * @param {string} b - Second string
     * @returns {number} Edit distance
     */
    levenshteinDistance(a, b) {
        const matrix = Array(b.length + 1).fill(null).map(() => Array(a.length + 1).fill(null));

        for (let i = 0; i <= a.length; i++) {
            matrix[0][i] = i;
        }

        for (let j = 0; j <= b.length; j++) {
            matrix[j][0] = j;
        }

        for (let j = 1; j <= b.length; j++) {
            for (let i = 1; i <= a.length; i++) {
                const indicator = a[i - 1] === b[j - 1] ? 0 : 1;
                matrix[j][i] = Math.min(
                    matrix[j][i - 1] + 1, // deletion
                    matrix[j - 1][i] + 1, // insertion
                    matrix[j - 1][i - 1] + indicator // substitution
                );
            }
        }

        return matrix[b.length][a.length];
    }

    /**
     * Calculate fuzzy match score for a drug against search term
     * @param {Object} drug - Drug object
     * @param {string} searchTerm - Search term
     * @returns {number} Match score (lower is better, -1 for no match)
     */
    calculateMatchScore(drug, searchTerm) {
        if (!searchTerm || searchTerm.length === 0) {
            return -1;
        }

        const term = searchTerm.toLowerCase().trim();
        const drugName = drug.name.toLowerCase();
        const commonName = drug.commonName ? drug.commonName.toLowerCase() : '';

        // Exact match gets highest priority
        if (drugName === term || commonName === term) {
            return 0;
        }

        // Starts with match gets high priority
        if (drugName.startsWith(term) || commonName.startsWith(term)) {
            return 1;
        }

        // Contains match gets medium priority
        if (drugName.includes(term) || commonName.includes(term)) {
            return 2;
        }

        // Fuzzy match using Levenshtein distance
        const nameDistance = this.levenshteinDistance(term, drugName);
        const commonNameDistance = commonName ? this.levenshteinDistance(term, commonName) : Infinity;

        const minDistance = Math.min(nameDistance, commonNameDistance);

        // Only consider matches within reasonable edit distance
        const maxDistance = Math.max(2, Math.floor(term.length * 0.4));
        if (minDistance <= maxDistance) {
            return 10 + minDistance; // Offset to prioritize other match types
        }

        return -1; // No match
    }

    /**
     * Search for drugs matching the given term
     * @param {string} searchTerm - Search term
     * @param {number} maxResults - Maximum number of results to return
     * @returns {Array} Array of matching drugs sorted by relevance
     */
    searchDrugs(searchTerm, maxResults = 10) {
        if (!searchTerm || searchTerm.trim().length === 0) {
            return [];
        }

        const allDrugs = this.getAllDrugs();
        const matches = [];

        for (const drug of allDrugs) {
            const score = this.calculateMatchScore(drug, searchTerm);
            if (score >= 0) {
                matches.push({ drug, score });
            }
        }

        // Sort by score (lower is better) and return drugs
        return matches
            .sort((a, b) => a.score - b.score)
            .slice(0, maxResults)
            .map(match => match.drug);
    }

    /**
     * Filter drugs by category
     * @param {string} category - Category to filter by
     * @returns {Array} Array of drugs in the specified category
     */
    filterByCategory(category) {
        return this.getAllDrugs().filter(drug =>
            drug.category && drug.category.toLowerCase() === category.toLowerCase()
        );
    }

    /**
     * Get drug by ID
     * @param {string} id - Drug ID
     * @returns {Object|null} Drug object or null if not found
     */
    getDrugById(id) {
        return this.getAllDrugs().find(drug => drug.id === id) || null;
    }

    /**
     * Add a custom drug
     * @param {Object} drugData - Drug data object
     * @returns {Object} The created drug with generated ID
     */
    addCustomDrug(drugData) {
        const customDrug = {
            id: `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            isCustom: true,
            ...drugData
        };

        this.customDrugs.push(customDrug);
        this.saveCustomDrugs();

        return customDrug;
    }

    /**
     * Remove a custom drug
     * @param {string} id - Drug ID to remove
     * @returns {boolean} True if drug was removed, false if not found
     */
    removeCustomDrug(id) {
        const index = this.customDrugs.findIndex(drug => drug.id === id);
        if (index >= 0) {
            this.customDrugs.splice(index, 1);
            this.saveCustomDrugs();
            return true;
        }
        return false;
    }

    /**
     * Get all available categories
     * @returns {Array} Array of unique categories
     */
    getCategories() {
        const categories = new Set();
        this.getAllDrugs().forEach(drug => {
            if (drug.category) {
                categories.add(drug.category);
            }
        });
        return Array.from(categories).sort();
    }
}

// Create singleton instance
const drugDatabase = new DrugDatabase();

export default drugDatabase;