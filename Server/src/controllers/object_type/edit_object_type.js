const ObjectType = require("../../models/object_type");
const Collection = require("../../models/collection");
const user_log = require("../../models/user_log");

const edit_object_type = async (req, res) => {
    try {
        const { object_type_id, object_type_name, collection_id, deleted } = req.body;
        const UserId = req.user?.user_id;

        if (!object_type_id) {
            return res.status(400).json({
                message: "object_type_id is required."
            });
        }

        const objectType = await ObjectType.findOne({
            where: { object_type_id, deleted: false }
        });

        if (!objectType) {
            return res.status(404).json({
                message: "Object Type not found."
            });
        }

        if (typeof deleted === 'boolean' && deleted === true) {
            objectType.deleted = true;
            await objectType.save();
            await user_log.create({
                user_id: UserId,
                action: "Delete Object Type",
                action_detail: JSON.stringify({ object_type_id })
            });
        }

        // Optional: validate collection_id if provided
        if (collection_id) {
            const collection = await Collection.findOne({
                where: { collection_id, deleted: false }
            });

            if (!collection) {
                return res.status(404).json({
                    message: "Collection not found."
                });
            }
        }

        const updatedData = {};

        if (object_type_name) updatedData.object_type_name = object_type_name;
        if (collection_id) updatedData.collection_id = collection_id;

        await objectType.update(updatedData);

        await user_log.create({
            user_id: UserId,
            action: "Edit Object Type",
            action_detail: JSON.stringify({ object_type_id, ...updatedData })
        });

        return res.status(200).json({
            message: "Object Type updated successfully.",
            object_type: objectType
        });

    } catch (err) {
        console.error("Error editing object type:", err);
        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

module.exports = edit_object_type;
