const Users = require('../../models/Users');
const admin_log = require("../../models/admin_log");

const terminate_user = async (req, res) => {
    try {
        const { id } = req.params;

        // Check if user exists
        const user = await Users.findOne({ where: { user_id: id } });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Set user status to false (terminate)
        user.user_status = false;
        await user.save();

        // -----------------------------
        // 📝 ADMIN LOG: TERMINATE USER
        // -----------------------------
        await admin_log.create({
            user_id: req.user.user_id,   // admin performing the action
            action: "Terminate User",
            action_detail: JSON.stringify({
                terminated_user_id: id,
                terminated_user_email: user.email
            }),
            action_user_id: id
        });
        // -----------------------------

        return res.json({ message: "User terminated successfully" });

    } catch (err) {
        console.error("Error terminating user:", err);
        return res.status(500).json({ message: "Error terminating user" });
    }
};

module.exports = terminate_user;
