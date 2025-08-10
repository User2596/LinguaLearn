/**
 * Levenshtein Distance Utility
 * Calculates the minimum number of single-character edits required to transform one string into another
 */

class LevenshteinUtil {
    /**
     * Calculate Levenshtein distance between two strings
     * @param {string} str1 - First string
     * @param {string} str2 - Second string
     * @param {Object} options - Normalization options
     * @returns {number} - Levenshtein distance
     */
    static distance(str1, str2, options = {}) {
        const {
            caseSensitive = false,
            ignorePunctuation = true,
            normalizeSpaces = true
        } = options;

        // Normalize strings
        const s1 = this.normalizeString(str1, { caseSensitive, ignorePunctuation, normalizeSpaces });
        const s2 = this.normalizeString(str2, { caseSensitive, ignorePunctuation, normalizeSpaces });

        // Create distance matrix
        const matrix = [];

        // Initialize first row and column
        for (let i = 0; i <= s2.length; i++) {
            matrix[i] = [i];
        }

        for (let j = 0; j <= s1.length; j++) {
            matrix[0][j] = j;
        }

        // Fill the matrix
        for (let i = 1; i <= s2.length; i++) {
            for (let j = 1; j <= s1.length; j++) {
                if (s2.charAt(i - 1) === s1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1, // substitution
                        matrix[i][j - 1] + 1,     // insertion
                        matrix[i - 1][j] + 1      // deletion
                    );
                }
            }
        }

        return matrix[s2.length][s1.length];
    }

    /**
     * Calculate similarity ratio between two strings (0-1)
     * @param {string} str1 - First string
     * @param {string} str2 - Second string
     * @param {Object} options - Normalization options
     * @returns {number} - Similarity ratio (0-1)
     */
    static similarity(str1, str2, options = {}) {
        const distance = this.distance(str1, str2, options);
        const maxLength = Math.max(str1.length, str2.length);

        if (maxLength === 0) return 1;

        return 1 - (distance / maxLength);
    }

    /**
     * Calculate similarity percentage between two strings (0-100)
     * @param {string} str1 - First string
     * @param {string} str2 - Second string
     * @param {Object} options - Normalization options
     * @returns {number} - Similarity percentage (0-100)
     */
    static similarityPercentage(str1, str2, options = {}) {
        return Math.round(this.similarity(str1, str2, options) * 100);
    }

    /**
     * Check if two strings are similar based on threshold
     * @param {string} str1 - First string
     * @param {string} str2 - Second string
     * @param {number} threshold - Similarity threshold (0-1)
     * @param {Object} options - Normalization options
     * @returns {boolean} - Whether strings are similar enough
     */
    static isSimilar(str1, str2, threshold = 0.7, options = {}) {
        return this.similarity(str1, str2, options) >= threshold;
    }

    /**
     * Normalize string based on options
     * @param {string} str - String to normalize
     * @param {Object} options - Normalization options
     * @returns {string} - Normalized string
     */
    static normalizeString(str, options = {}) {
        const {
            caseSensitive = false,
            ignorePunctuation = true,
            normalizeSpaces = true
        } = options;

        let normalized = str;

        // Handle case sensitivity
        if (!caseSensitive) {
            normalized = normalized.toLowerCase();
        }

        // Remove punctuation
        if (ignorePunctuation) {
            normalized = normalized.replace(/[^\w\s]/gi, '');
        }

        // Normalize spaces
        if (normalizeSpaces) {
            normalized = normalized.replace(/\s+/g, ' ').trim();
        }

        return normalized;
    }

    /**
     * Get detailed comparison result
     * @param {string} expected - Expected string
     * @param {string} actual - Actual string
     * @param {Object} config - Configuration options
     * @returns {Object} - Detailed comparison result
     */
    static compare(expected, actual, config = {}) {
        const {
            threshold = 0.7,
            caseSensitive = false,
            ignorePunctuation = true,
            normalizeSpaces = true
        } = config;

        const options = { caseSensitive, ignorePunctuation, normalizeSpaces };

        const distance = this.distance(expected, actual, options);
        const similarity = this.similarity(expected, actual, options);
        const percentage = this.similarityPercentage(expected, actual, options);
        const isAcceptable = similarity >= threshold;
        const isPerfect = similarity >= 0.95;

        return {
            expected: this.normalizeString(expected, options),
            actual: this.normalizeString(actual, options),
            distance,
            similarity,
            percentage,
            isAcceptable,
            isPerfect,
            threshold,
            feedback: this.getFeedback(similarity)
        };
    }

    /**
     * Get feedback message based on similarity score
     * @param {number} similarity - Similarity score (0-1)
     * @returns {string} - Feedback message
     */
    static getFeedback(similarity) {
        if (similarity >= 0.95) {
            return 'Perfect! Excellent pronunciation.';
        } else if (similarity >= 0.85) {
            return 'Great job! Very good pronunciation.';
        } else if (similarity >= 0.7) {
            return 'Good attempt. Try to pronounce more clearly.';
        } else if (similarity >= 0.5) {
            return 'Keep practicing. Focus on the pronunciation.';
        } else {
            return 'Try again. Listen carefully and repeat.';
        }
    }

    /**
     * Calculate score based on similarity and threshold
     * @param {number} similarity - Similarity score (0-1)
     * @param {number} threshold - Minimum threshold (0-1)
     * @param {boolean} partialCredit - Allow partial credit
     * @returns {number} - Final score (0-1)
     */
    static calculateScore(similarity, threshold = 0.7, partialCredit = true) {
        if (similarity >= 0.95) {
            return 1; // Perfect score
        }

        if (similarity >= threshold) {
            if (partialCredit) {
                // Scale the score based on how much above threshold
                return (similarity - threshold) / (1 - threshold);
            } else {
                return 1; // Pass/fail system
            }
        }

        return 0; // Below threshold
    }
}

module.exports = LevenshteinUtil;
