// controllers/catagory/create_catagory.js
const Catagory = require("../../models/catagory");
const user_log = require("../../models/user_log");

const create_catagory = async (req, res) => {
    try {
        const { catagory_name } = req.body;
        const UserId = req.user?.user_id;

        if (!catagory_name) {
            return res.status(400).json({
                message: "catagory_name is required."
            });
        }

        // Prevent duplicate
        const existing = await Catagory.findOne({
            where: { catagory_name, deleted: false }
        });

        if (existing) {
            return res.status(400).json({
                message: "Catagory already exists."
            });
        }

        const newCatagory = await Catagory.create({
            catagory_name,
            deleted: false
        });

        await user_log.create({
            user_id: UserId,
            action: "Create Catagory",
            action_detail: JSON.stringify({ 
                "catagory_id": newCatagory.catagory_id,
                "catagory_name": catagory_name 
            })
        });

        return res.status(201).json({
            message: "Catagory created successfully.",
            catagory: newCatagory
        });

    } catch (err) {
        console.error("Error creating catagory:", err);
        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

module.exports = create_catagory;
