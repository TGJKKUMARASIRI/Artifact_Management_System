// controllers/catagory/edit_catagory.js
const Catagory = require("../../models/catagory");
const user_log = require("../../models/user_log");

const edit_catagory = async (req, res) => {
    try {
        const { catagory_id, catagory_name, deleted } = req.body;
        const UserId = req.user?.user_id;

        const catagory = await Catagory.findByPk(catagory_id);

        if (!catagory) {
            return res.status(404).json({
                message: "Catagory not found."
            });
        }

        if (catagory_name && catagory.catagory_name !== catagory_name) {
            catagory.catagory_name = catagory_name;
            await user_log.create({
                user_id: UserId,
                action: "Edit Catagory",
                action_detail: JSON.stringify({
                    "catagory_id": catagory_id,
                    "catagory_name": catagory_name
                })
            });
        }

        if (typeof deleted === "boolean" && catagory.deleted !== deleted) {
            await user_log.create({
                user_id: UserId,
                action: "Delete Catagory",
                action_detail: JSON.stringify({ "Catagory ID": catagory_id, "Set deleted to": deleted })
            });
            catagory.deleted = deleted;
        }

        await catagory.save();

        return res.status(200).json({
            message: "Catagory updated successfully.",
            catagory
        });

    } catch (err) {
        console.error("Error editing catagory:", err);
        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

module.exports = edit_catagory;
