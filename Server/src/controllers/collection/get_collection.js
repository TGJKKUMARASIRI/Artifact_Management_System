const Collection = require("../../models/collection");
const Catagory = require("../../models/catagory");

const get_collection = async (req, res) => {
    try {
        const { catagory_id } = req.body; 
        const includeDeleted = req.query.includeDeleted === "true";

        if (!catagory_id) {
            return res.status(400).json({
                message: "catagory_id is required."
            });
        }

        // Ensure catagory exists
        const cat = await Catagory.findOne({
            where: { catagory_id, deleted: false }
        });

        if (!cat) {
            return res.status(404).json({
                message: "Catagory not found or has been deleted."
            });
        }

        const collections = await Collection.findAll({
            where: {
                catagory_id,
                ...(includeDeleted ? {} : { deleted: false })
            }
        });

        return res.status(200).json({ data: collections });

    } catch (err) {
        console.error("Error fetching collections:", err);
        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

module.exports = get_collection;
