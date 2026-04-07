// // const Artifacts = require('../../models/Artifacts');

// // // Update an artifact
// // const updateArtifact = async (req, res) => {
// //     try {
// //         // const { id } = req.params;
// //         const { name, url_artifact, url_rgpage, location, repage_no, photo_id, registration_id, catagory_id, id } = req.body;
// //         const artifact = await Artifacts.findByPk(id);
// //         artifact.name = name || artifact.name;
// //         artifact.url_artifact = url_artifact || artifact.url_artifact;
// //         artifact.url_rgpage = url_rgpage || artifact.url_rgpage;
// //         artifact.location = location || artifact.location;
// //         artifact.repage_no = repage_no || artifact.repage_no;
// //         artifact.photo_id = photo_id || artifact.photo_id;
// //         artifact.registration_id = registration_id || artifact.registration_id;
// //         artifact.catagory_id = catagory_id || artifact.catagory_id;
// //         await artifact.save();
// //         res.json(artifact);
// //     } catch (err) {
// //         res.status(500).json({ message: err.message });
// //     }
// // };

// // module.exports = updateArtifact;

// const fs = require("fs");
// const path = require("path");
// const Artifacts = require('../../models/Artifacts');
// const { encryptFile } = require('../../utils/encryption');
// const { processImage } = require('../../utils/processImage');
// const multer = require("multer");

// // Multer setup for file upload in update
// const storage = multer.diskStorage({
//     destination: "./uploads",
//     filename: (req, file, cb) => {
//         cb(null, Date.now() + "-" + file.originalname);
//     },
// });
// const upload = multer({ storage });

// // Update an artifact
// const updateArtifact = async (req, res) => {
//     try {
//         const { id, name, location, repage_no, photo_id, registration_id, catagory_id } = req.body;
//         const artifact = await Artifacts.findByPk(id);

//         if (!artifact) {
//             return res.status(404).json({ message: "Artifact not found" });
//         }

//         // Process new artifact image if provided
//         if (req.files && req.files.artifact) {
//             const originalPath = req.files.artifact[0].path;
//             const processedPath = originalPath + "_processed.jpg";

//             await processImage(originalPath, processedPath);
//             const encryptedPath = encryptFile(processedPath);

//             // Remove old file
//             if (artifact.url_artifact && fs.existsSync(artifact.url_artifact)) {
//                 fs.unlinkSync(artifact.url_artifact);
//             }

//             // Clean temp files
//             fs.unlinkSync(originalPath);
//             fs.unlinkSync(processedPath);

//             artifact.url_artifact = encryptedPath;
//         }

//         // Process new register page image if provided
//         if (req.files && req.files.rgpage) {
//             const originalPath = req.files.rgpage[0].path;
//             const processedPath = originalPath + "_processed.jpg";

//             await processImage(originalPath, processedPath);
//             const encryptedPath = encryptFile(processedPath);

//             // Remove old file
//             if (artifact.url_rgpage && fs.existsSync(artifact.url_rgpage)) {
//                 fs.unlinkSync(artifact.url_rgpage);
//             }

//             // Clean temp files
//             fs.unlinkSync(originalPath);
//             fs.unlinkSync(processedPath);

//             artifact.url_rgpage = encryptedPath;
//         }

//         // Update other fields
//         artifact.name = name || artifact.name;
//         artifact.location = location || artifact.location;
//         artifact.repage_no = repage_no || artifact.repage_no;
//         artifact.photo_id = photo_id || artifact.photo_id;
//         artifact.registration_id = registration_id || artifact.registration_id;
//         artifact.catagory_id = catagory_id || artifact.catagory_id;

//         await artifact.save();

//         res.json({ message: "Artifact updated successfully", artifact });

//     } catch (err) {
//         console.error("Error updating artifact:", err);
//         res.status(500).json({ message: "Internal server error" });
//     }
// };

// module.exports = { updateArtifact, upload };

const fs = require("fs");
const Artifacts = require('../../models/Artifacts');
const { encryptFile } = require('../../utils/encryption');
const { processImage } = require('../../utils/processImage');
const multer = require("multer");
const axios = require("axios");
const FormData = require("form-data");

// Multer setup
const storage = multer.diskStorage({
    destination: "./uploads",
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    },
});
const upload = multer({ storage });

// Update Artifact
const updateArtifact = async (req, res) => {
    try {
        const {
            id,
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

        const artifact = await Artifacts.findByPk(id);

        if (!artifact) {
            return res.status(404).json({ message: "Artifact not found" });
        }

        /* =========================
           Update Artifact Image
        ========================== */
        if (req.files?.artifact) {
            const originalPath = req.files.artifact[0].path;

            // Get new vector for the updated image
            try {
                const formData = new FormData();
                formData.append('file', fs.createReadStream(originalPath));
                
                // Replaced localhost with 127.0.0.1 to avoid IPv6 resolution issues
                const response = await axios.post('http://127.0.0.1:8000/get-vector', formData, {
                    headers: {
                        ...formData.getHeaders()
                    }
                });
                
                if (response.data && response.data.vector) {
                    artifact.image_vector = JSON.stringify(response.data.vector);
                }
            } catch (error) {
                console.error("Error getting vector from AI engine during update:", error);
                // Optionally handle the failure
            }

            const processedPath = originalPath + "_processed.jpg";

            await processImage(originalPath, processedPath);
            const encryptedPath = encryptFile(processedPath);

            if (artifact.url_artifact && fs.existsSync(artifact.url_artifact)) {
                fs.unlinkSync(artifact.url_artifact);
            }

            fs.unlinkSync(originalPath);
            fs.unlinkSync(processedPath);

            artifact.url_artifact = encryptedPath;
        }

        /* =========================
           Update Register Page Image
        ========================== */
        if (req.files?.rgpage) {
            const originalPath = req.files.rgpage[0].path;
            const processedPath = originalPath + "_processed.jpg";

            await processImage(originalPath, processedPath);
            const encryptedPath = encryptFile(processedPath);

            if (artifact.url_rgpage && fs.existsSync(artifact.url_rgpage)) {
                fs.unlinkSync(artifact.url_rgpage);
            }

            fs.unlinkSync(originalPath);
            fs.unlinkSync(processedPath);

            artifact.url_rgpage = encryptedPath;
        }

        /* =========================
           Update Metadata Fields
        ========================== */
        artifact.name = name ?? artifact.name;
        artifact.location = location ?? artifact.location;
        artifact.repage_no = repage_no ?? artifact.repage_no;
        artifact.photo_id = photo_id ?? artifact.photo_id;
        artifact.registration_id = registration_id ?? artifact.registration_id;

        artifact.catagory_id = catagory_id ? parseInt(catagory_id, 10) : artifact.catagory_id;
        artifact.collection_id = collection_id ? parseInt(collection_id, 10) : artifact.collection_id;
        artifact.object_type_id = object_type_id ? parseInt(object_type_id, 10) : artifact.object_type_id;
        artifact.museum_id = museum_id ? parseInt(museum_id, 10) : artifact.museum_id;

        artifact.origin = origin ?? artifact.origin;
        artifact.acquisition_date = acquisition_date ?? artifact.acquisition_date;
        artifact.acquisition_method = acquisition_method ?? artifact.acquisition_method;
        artifact.period = period ?? artifact.period;
        artifact.material = material ?? artifact.material;
        artifact.measurements = measurements ?? artifact.measurements;
        artifact.current_location = current_location ?? artifact.current_location;
        artifact.remark = remark ?? artifact.remark;
        artifact.tags = tags ?? artifact.tags;

        await artifact.save();

        return res.json({
            message: "Artifact updated successfully",
            artifact
        });

    } catch (err) {
        console.error("Error updating artifact:", err);
        return res.status(500).json({ message: "Internal server error" });
    }
};

module.exports = { updateArtifact, upload };
