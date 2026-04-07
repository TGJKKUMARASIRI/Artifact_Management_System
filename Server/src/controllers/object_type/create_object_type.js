const ObjectType = require("../../models/object_type");
const Collection = require("../../models/collection");
const user_log = require("../../models/user_log");

const create_object_type = async (req, res) => {
    try {
        const { object_type_name, collection_id } = req.body;
        const UserId = req.user?.user_id;

        if (!object_type_name || !collection_id) {
            return res.status(400).json({
                message: "object_type_name and collection_id are required."
            });
        }

        // Ensure collection exists
        const collection = await Collection.findOne({
            where: { collection_id, deleted: false }
        });

        if (!collection) {
            return res.status(404).json({
                message: "Collection not found or deleted."
            });
        }

        // Prevent duplicate
        const existing = await ObjectType.findOne({
            where: { object_type_name, collection_id, deleted: false }
        });

        if (existing) {
            return res.status(400).json({
                message: "Object Type already exists in this collection."
            });
        }

        const newType = await ObjectType.create({
            object_type_name,
            collection_id,
            deleted: false
        });

        await user_log.create({
            user_id: UserId,
            action: "Create Object Type",
            action_detail: JSON.stringify({
                object_type_id: newType.object_type_id,
                object_type_name,
                collection_id
            })
        });

        return res.status(201).json({
            message: "Object Type created successfully.",
            object_type: newType
        });

    } catch (err) {
        console.error("Error creating object type:", err);
        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

module.exports = create_object_type;
