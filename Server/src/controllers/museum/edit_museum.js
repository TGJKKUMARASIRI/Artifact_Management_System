// controllers/museum/edit_museum.js
const Museum = require("../../models/museum");
const user_log = require("../../models/user_log");

const edit_museum = async (req, res) => {
    try {
        const { museum_id, museum_name, deleted } = req.body;
        const UserId = req.user?.user_id;

        const museum = await Museum.findByPk(museum_id);

        if (!museum) {
            return res.status(404).json({
                message: "Museum not found."
            });
        }

        // Update name
        if (museum_name) {
            museum.museum_name = museum_name;
        }

        // Soft delete
        if (typeof deleted === "boolean" && deleted !== museum.deleted) {
            await user_log.create({
                user_id: UserId,
                action: deleted ? "Delete Museum" : "Restore Museum",
                action_detail: JSON.stringify({
                    museum_id,
                    updated_fields: { museum_name, deleted }
                })
            });

            museum.deleted = deleted;
        }

        await museum.save();

        // Log general update
        await user_log.create({
            user_id: UserId,
            action: "Edit Museum",
            action_detail: JSON.stringify({
                museum_id,
                updated_fields: { museum_name, deleted }
            })
        });

        return res.status(200).json({
            message: "Museum updated successfully.",
            museum
        });

    } catch (err) {
        console.error("Error editing museum:", err);
        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

module.exports = edit_museum;
