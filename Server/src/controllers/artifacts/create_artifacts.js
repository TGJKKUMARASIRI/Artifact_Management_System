// const Artifacts = require('../../models/Artifacts');
// const { encryptFile } = require('../../utils/encryption');
// const multer = require("multer");
// const fs = require("fs");
// const path = require("path");
// const { processImage } = require('../../utils/processImage');

// // Multer Setup
// const storage = multer.diskStorage({
//     destination: "./uploads",
//     filename: (req, file, cb) => {
//         cb(null, Date.now() + "-" + file.originalname);
//     },
// });
// const upload = multer({ storage });

// // Create an artifact
// // Create Artifact with Encrypted File
// const createArtifact = async (req, res) => {
//     try {
//         const { name, location, repage_no, photo_id, registration_id, catagory_id } = req.body;

//         if (!req.files || !req.files.artifact || !req.files.rgpage) {
//             return res.status(400).json({ message: "Both artifact and rgpage files are required." });
//         }

//         // Paths
//         const originalArtifactPath = req.files.artifact[0].path;
//         const originalRgpagePath = req.files.rgpage[0].path;

//         const processedArtifactPath = originalArtifactPath + "_processed.jpg";
//         const processedRgpagePath = originalRgpagePath + "_processed.jpg";

//         // Compress & Watermark
//         await processImage(originalArtifactPath, processedArtifactPath);
//         await processImage(originalRgpagePath, processedRgpagePath);

//         // Encrypt & Store Files
//         const encryptedArtifactPath = encryptFile(processedArtifactPath);
//         const encryptedRgpagePath = encryptFile(processedRgpagePath);

//         // Clean up original + processed (optional but recommended)
//         fs.unlinkSync(originalArtifactPath);
//         fs.unlinkSync(originalRgpagePath);
//         fs.unlinkSync(processedArtifactPath);
//         fs.unlinkSync(processedRgpagePath);

//         // Encrypt & Store Files
//         // const encryptedArtifactPath = encryptFile(req.files.artifact[0].path);
//         // const encryptedRgpagePath = encryptFile(req.files.rgpage[0].path);

//         // Remove original files
//         // fs.unlinkSync(req.files.artifact[0].path);
//         // fs.unlinkSync(req.files.rgpage[0].path);

//         // Store Encrypted File Paths in DB
//         const artifact = await Artifacts.create({
//             name,
//             url_artifact: encryptedArtifactPath,
//             url_rgpage: encryptedRgpagePath,
//             location,
//             repage_no,
//             photo_id,
//             registration_id,
//             catagory_id,
//         });

//         res.status(201).json({ message: "Artifact created successfully!", artifact });
//     } catch (err) {
//         console.error("Error creating artifact:", err);
//         res.status(500).json({ message: "Internal server error" });
//     }
// };

// module.exports = { createArtifact, upload };

const Artifacts = require('../../models/Artifacts');
const { encryptFile } = require('../../utils/encryption');
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const axios = require("axios");
const FormData = require("form-data");
const { processImage } = require('../../utils/processImage');

// Multer Setup
const storage = multer.diskStorage({
    destination: "./uploads",
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    },
});
const upload = multer({ storage });

// Create Artifact with Encrypted Files
const createArtifact = async (req, res) => {
    try {
        const {
            name,
            location,
            repage_no,
            photo_id,
            registration_id,
            catagory_id,
            collection_id,
            object_type_id,
            museum_id,
            origin,
            acquisition_date,
            acquisition_method,
            period,
            material,
            measurements,
            current_location,
            remark,
            tags
        } = req.body;

        console.log("Request Body:", req.body);

        if (!req.files || !req.files.artifact || !req.files.rgpage) {
            return res.status(400).json({
                message: "Both artifact and rgpage files are required."
            });
        }

        // Original file paths
        const originalArtifactPath = req.files.artifact[0].path;
        const originalRgpagePath = req.files.rgpage[0].path;

        let imageVectorStr = null;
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
                imageVectorStr = JSON.stringify(response.data.vector);
            }
        } catch (error) {
            console.error("Error getting vector from AI engine:", error);
            // Decide if you want to fail the creation or continue without vector
            // throw error; 
        }

        // Processed output paths
        const processedArtifactPath = originalArtifactPath + "_processed.jpg";
        const processedRgpagePath = originalRgpagePath + "_processed.jpg";

        // Compress & Watermark
        await processImage(originalArtifactPath, processedArtifactPath);
        await processImage(originalRgpagePath, processedRgpagePath);

        // Encrypt processed files
        const encryptedArtifactPath = encryptFile(processedArtifactPath);
        const encryptedRgpagePath = encryptFile(processedRgpagePath);

        // Cleanup original & processed images
        fs.unlinkSync(originalArtifactPath);
        fs.unlinkSync(originalRgpagePath);
        fs.unlinkSync(processedArtifactPath);
        fs.unlinkSync(processedRgpagePath);

        // Create Artifact
        const artifact = await Artifacts.create({
            name,
            url_artifact: encryptedArtifactPath,
            url_rgpage: encryptedRgpagePath,
            location,
            repage_no,
            photo_id,
            registration_id,
            catagory_id: parseInt(catagory_id, 10),
            collection_id: parseInt(collection_id, 10),
            object_type_id,
            museum_id,
            origin,
            acquisition_date,
            acquisition_method,
            period,
            material,
            measurements,
            current_location,
            remark,
            tags,
            image_vector: imageVectorStr
        });

        return res.status(201).json({
            message: "Artifact created successfully!",
            artifact
        });

    } catch (err) {
        console.error("Error creating artifact:", err);
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

module.exports = { createArtifact, upload };
