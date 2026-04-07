// controllers/museum/get_museum.js
const Museum = require("../../models/museum");

const get_museum = async (req, res) => {
    try {
        const includeDeleted = req.query.includeDeleted === "true";

        const museums = await Museum.findAll({
            where: includeDeleted ? {} : { deleted: false }
        });

        return res.status(200).json({ data: museums });

    } catch (err) {
        console.error("Error fetching museums:", err);
        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

module.exports = get_museum;
