// controllers/catagory/get_catagory.js
const Catagory = require("../../models/catagory");
// const user_log = require("../../models/user_log");

const get_catagory = async (req, res) => {
    try {
        const includeDeleted = req.query.includeDeleted === "true";
        const UserId = req.user?.user_id;

        const catagories = await Catagory.findAll({
            where: includeDeleted ? {} : { deleted: false }
        });

        // await user_log.create({
        //     user_id: UserId,
        //     action: "View Catagories"
        // });

        return res.status(200).json({
            data: catagories
        });

    } catch (err) {
        console.error("Error fetching catagories:", err);
        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

module.exports = get_catagory;
