// controllers/museum/create_museum.js
const Museum = require("../../models/museum");
const user_log = require("../../models/user_log");

const create_museum = async (req, res) => {
    try {
        const { museum_name } = req.body;
        const UserId = req.user?.user_id;

        if (!museum_name) {
            return res.status(400).json({
                message: "museum_name is required."
            });
        }

        // Prevent duplicate
        const exists = await Museum.findOne({
            where: { museum_name, deleted: false }
        });

        if (exists) {
            return res.status(400).json({
                message: "Museum already exists."
            });
        }

        const newMuseum = await Museum.create({
            museum_name,
            deleted: false
        });

        await user_log.create({
            user_id: UserId,
            action: "Create Museum",
            action_detail: JSON.stringify({
                museum_id: newMuseum.museum_id,
                museum_name
            })
        });

        return res.status(201).json({
            message: "Museum created successfully.",
            museum: newMuseum
        });

    } catch (err) {
        console.error("Error creating museum:", err);
        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

module.exports = create_museum;
