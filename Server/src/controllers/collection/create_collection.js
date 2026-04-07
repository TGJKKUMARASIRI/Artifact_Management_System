const Collection = require("../../models/collection");
const Catagory = require("../../models/catagory");
const user_log = require("../../models/user_log");

const create_collection = async (req, res) => {
    try {
        const { collection_name, catagory_id } = req.body;
        const UserId = req.user?.user_id;

        if (!collection_name || !catagory_id) {
            return res.status(400).json({
                message: "collection_name and catagory_id are required."
            });
        }

        // Check category exists
        const cat = await Catagory.findOne({
            where: { catagory_id, deleted: false }
        });

        if (!cat) {
            return res.status(404).json({
                message: "Catagory not found or has been deleted."
            });
        }

        // Check for duplicate under same category
        const existing = await Collection.findOne({
            where: {
                collection_name,
                catagory_id,
                deleted: false
            }
        });

        if (existing) {
            return res.status(400).json({
                message: "Collection already exists under the selected Catagory."
            });
        }

        const newCollection = await Collection.create({
            collection_name,
            catagory_id,
            deleted: false
        });

        // Log action
        await user_log.create({
            user_id: UserId,
            action: "Create Collection",
            action_detail: JSON.stringify({
                collection_id: newCollection.collection_id,
                collection_name,
                catagory_id
            })
        });

        return res.status(201).json({
            message: "Collection created successfully.",
            collection: newCollection
        });

    } catch (err) {
        console.error("Error creating collection:", err);
        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

module.exports = create_collection;
