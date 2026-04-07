const Artifacts = require('../../models/Artifacts');
const catagory = require('../../models/catagory');
const collection = require('../../models/collection');
const object_type = require('../../models/object_type');
const museum = require('../../models/museum');
const { calculateCosineSimilarity } = require('../../utils/cosineSimilarity');
const { decryptFile } = require('../../utils/encryption');
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

const searchVisual = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Search image file is required." });
        }

        const originalArtifactPath = req.file.path;

        // 1. Get vector for the search image from FastAPI
        let searchVector = null;
        try {
            const formData = new FormData();
            formData.append('file', fs.createReadStream(originalArtifactPath));
            
            // Replaced localhost with 127.0.0.1 to avoid IPv6 resolution issues
            const response = await axios.post('http://127.0.0.1:8000/get-vector', formData, {
                headers: {
                    ...formData.getHeaders()
                }
            });
            
            if (response.data && response.data.vector) {
                searchVector = response.data.vector;
            }
        } catch (error) {
            console.error("Error getting vector from AI engine:", error);
            fs.unlinkSync(originalArtifactPath);
            return res.status(500).json({ message: "Error communicating with AI engine to get image vector." });
        }

        // Cleanup the temporary search upload file
        fs.unlinkSync(originalArtifactPath);

        if (!searchVector) {
            return res.status(500).json({ message: "Failed to generate vector for the search image." });
        }

        // 2. Fetch all artifacts to compare
        const artifacts = await Artifacts.findAll({
            where: { deleted: false },
            include: [
                { model: catagory, attributes: ['catagory_id', 'catagory_name'] },
                { model: collection, attributes: ['collection_id', 'collection_name'] },
                { model: object_type, attributes: ['object_type_id', 'object_type_name'] },
                { model: museum, attributes: ['museum_id', 'museum_name'] }
            ]
        });

        // 3. Compute similarities
        const results = [];
        for (const artifact of artifacts) {
            let artifactVector = null;
            if (artifact.image_vector) {
                try {
                    artifactVector = JSON.parse(artifact.image_vector);
                } catch (e) {
                    // Ignore parsing errors for individual artifacts
                    console.warn(`Failed to parse vector for artifact ${artifact.id}`);
                }
            }

            if (artifactVector) {
                const similarity = calculateCosineSimilarity(searchVector, artifactVector);
                results.push({
                    artifact: artifact,
                    similarity: similarity
                });
            }
        }

        // 4. Sort by similarity (descending) and take top 5
        results.sort((a, b) => b.similarity - a.similarity);
        const top5 = results.slice(0, 5).map(result => {
            const artifactData = result.artifact.toJSON();
            try {
                const artifactImg = decryptFile(artifactData.url_artifact);
                const rgpageImg = decryptFile(artifactData.url_rgpage);

                return {
                    ...artifactData,
                    artifact_base64: `data:image/jpeg;base64,${artifactImg.toString('base64')}`,
                    rgpage_base64: `data:image/jpeg;base64,${rgpageImg.toString('base64')}`,
                    similarityScore: result.similarity
                };
            } catch (err) {
                console.error("Decryption error for record", artifactData.artifact_id, err);
                return {
                    ...artifactData,
                    artifact_base64: null,
                    rgpage_base64: null,
                    similarityScore: result.similarity
                };
            }
        });

        return res.status(200).json({
            message: "Visual search completed successfully",
            results: top5
        });

    } catch (err) {
        console.error("Error during visual search:", err);
        return res.status(500).json({ message: "Internal server error during visual search" });
    }
};

module.exports = searchVisual;