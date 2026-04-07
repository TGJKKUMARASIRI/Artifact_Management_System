const Users = require('../../models/Users');
const admin_log = require("../../models/admin_log");

const update_user = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, role_id } = req.body;
        await Users.update({ name, email, role_id }, { where: { user_id: id} });
        await admin_log.create({
            user_id: req.user.user_id,   // admin performing the action
            action: "Terminate User",
            action_detail: JSON.stringify({
                user_id: id,
                name: name,
                email: email,
                role_id: role_id
            }),
            action_user_id: id
        });
        res.json({ message: "User updated successfully"});
    } catch (err) {
        res.status(500).json({ message: "Error updating user" });
    }
}

module.exports = update_user;