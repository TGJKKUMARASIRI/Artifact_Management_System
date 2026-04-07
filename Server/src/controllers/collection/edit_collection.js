const { Op } = require('sequelize');
const Collection = require("../../models/collection");
const Catagory = require("../../models/catagory");
const user_log = require("../../models/user_log");

const edit_collection = async (req, res) => {
    try {
        const { collection_id, collection_name, catagory_id, deleted } = req.body;
        const UserId = req.user?.user_id;

        if (!collection_id) {
            return res.status(400).json({ message: "collection_id is required." });
        }

        const collection = await Collection.findOne({
            where: { collection_id, deleted: false }
        });

        if (!collection) {
            return res.status(404).json({ message: "Collection not found." });
        }

        // Soft delete / restore
        if (typeof deleted === 'boolean' && deleted !== collection.deleted) {
            collection.deleted = deleted;
            await collection.save();
            await user_log.create({
                user_id: UserId,
                action: deleted ? "Delete Collection" : "Restore Collection",
                action_detail: JSON.stringify({ collection_id })
            });
        }

        // If category is provided, validate exists
        if (catagory_id) {
            const cat = await Catagory.findOne({ where: { catagory_id, deleted: false } });
            if (!cat) {
                return res.status(404).json({ message: "Catagory not found or deleted." });
            }
        }

        // Check for duplicate under same category when name or category changes
        if (collection_name || catagory_id) {
            const nameToCheck = collection_name || collection.collection_name;
            const categoryToCheck = catagory_id || collection.catagory_id;

            // Use Sequelize Op.ne if available
            const existing = await Collection.findOne({
                where: {
                    collection_name: nameToCheck,
                    catagory_id: categoryToCheck,
                    deleted: false,
                    collection_id: { [Op.ne]: collection_id }
                }
            });

            if (existing) {
                return res.status(400).json({ message: "Another collection with same name exists in the selected category." });
            }
        }

        const updatedData = {};
        if (collection_name) updatedData.collection_name = collection_name;
        if (catagory_id) updatedData.catagory_id = catagory_id;

        if (Object.keys(updatedData).length > 0) {
            await collection.update(updatedData);
            await user_log.create({
                user_id: UserId,
                action: "Edit Collection",
                action_detail: JSON.stringify({ collection_id, ...updatedData })
            });
        }

        return res.status(200).json({ message: "Collection updated successfully.", collection });

    } catch (err) {
        console.error("Error editing collection:", err);
        return res.status(500).json({ message: "Internal server error." });
    }
};

module.exports = edit_collection;
