/**
 * Calculate the cosine similarity between two vectors.
 * Returns a value between 0 (completely dissimilar) and 1 (identical).
 * @param {number[]} vecA - The first vector
 * @param {number[]} vecB - The second vector
 * @returns {number} The cosine similarity score
 */
function calculateCosineSimilarity(vecA, vecB) {
    if (!vecA || !vecB || vecA.length !== vecB.length || vecA.length === 0) {
        return 0;
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }

    if (normA === 0 || normB === 0) {
        return 0;
    }

    // Math.sqrt(normA) * Math.sqrt(normB) = Math.sqrt(normA * normB)
    const similarity = dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));

    // Cosine similarity ranges from -1 to 1, but for standard positive feature vectors
    // it ranges from 0 to 1. Ensure we bound it correctly.
    // Normalized to 0 to 1 range safely just in case
    return Math.max(0, Math.min(1, similarity));
}

module.exports = { calculateCosineSimilarity };
