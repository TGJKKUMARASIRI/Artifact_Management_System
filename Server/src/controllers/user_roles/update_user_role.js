const user_roles = require("../../models/user_roles");
const admin_log = require("../../models/admin_log");
const { Op } = require("sequelize");

const edit_user_role = async (req, res) => {
    try {
        // const { id } = req.params; // Role ID to edit
        const { id, role, permissions } = req.body;
        const adminUserId = req.user?.user_id;

        // Validate body
        if (!role && !permissions) {
            return res.status(400).json({
                message: "Nothing to update. Provide role or permissions."
            });
        }

        // Find existing role
        const existingRole = await user_roles.findOne({ where: { user_role_id: id } });

        if (!existingRole) {
            return res.status(404).json({ message: "User role not found." });
        }

        // Prevent duplicate role names
        if (role) {
            const duplicateName = await user_roles.findOne({
                where: { role, user_role_id: { [Op.ne]: id } }
            });

            if (duplicateName) {
                return res.status(400).json({ message: "Role name already exists." });
            }
        }

        const oldData = {
            role: existingRole.role,
            permissions: existingRole.permissions
        };

        // Update fields
        if (role) existingRole.role = role;
        if (permissions) existingRole.permissions = permissions;

        await existingRole.save();

        // ---------------------------
        // 🔥 LOG UPDATE
        // ---------------------------
        await admin_log.create({
            user_id: adminUserId,
            action: "Edit User Role",
            action_detail: JSON.stringify({
                role_id: id,
                old: oldData,
                new: {
                    role: role || oldData.role,
                    permissions: permissions || oldData.permissions
                }
            })
        });

        return res.json({
            message: "User role updated successfully.",
            updated_role: existingRole
        });

    } catch (err) {
        console.error("Error updating user role:", err);
        return res.status(500).json({ message: "Internal server error." });
    }
};

module.exports = edit_user_role;
