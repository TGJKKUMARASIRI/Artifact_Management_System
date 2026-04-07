const ObjectType = require("../../models/object_type");
const Collection = require("../../models/collection");

const get_object_type = async (req, res) => {
    try {
        const { collection_id } = req.body;
        const includeDeleted = req.query.includeDeleted === "true";

        if (!collection_id) {
            return res.status(400).json({
                message: "collection_id is required."
            });
        }

        // Ensure collection exists
        const collection = await Collection.findOne({
            where: { collection_id, deleted: false }
        });

        if (!collection) {
            return res.status(404).json({
                message: "Collection not found or has been deleted."
            });
        }

        const objectTypes = await ObjectType.findAll({
            where: {
                collection_id,
                ...(includeDeleted ? {} : { deleted: false })
            }
        });

        return res.status(200).json({ data: objectTypes });

    } catch (err) {
        console.error("Error fetching object types:", err);
        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

module.exports = get_object_type;
