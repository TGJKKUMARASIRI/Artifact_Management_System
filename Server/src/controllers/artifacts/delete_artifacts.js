const fs = require('fs');
const path = require('path');
const Artifacts = require('../../models/Artifacts');

// Delete artifact and its files
const deleteArtifact = async (req, res) => {
    try {
        const { id } = req.body;

        const artifact = await Artifacts.findByPk(Number(id));

        if (!artifact) {
            return res.status(404).json({ message: "Artifact not found" });
        }

        // Update the 'deleted' field to true
        artifact.deleted = true;
        await artifact.save();

        // // Delete encrypted images if they exist
        // if (artifact.url_artifact && fs.existsSync(artifact.url_artifact)) {
        //     fs.unlinkSync(artifact.url_artifact);
        // }

        // if (artifact.url_rgpage && fs.existsSync(artifact.url_rgpage)) {
        //     fs.unlinkSync(artifact.url_rgpage);
        // }

        // // Delete record from DB
        // await artifact.destroy();

        res.status(200).json({ message: "Artifact deleted successfully" });
    } catch (err) {
        // console.error("Error deleting artifact:", err);
        res.status(500).json({ message: "Internal server error" });
    }
};

module.exports = deleteArtifact;
