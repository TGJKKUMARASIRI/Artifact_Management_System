// const user_roles = require("../../models/user_roles");

// const create_user_role = async (req, res) => {
//     try {
//         const { role, permissions } = req.body;

//         // Validate input
//         if (!role || !permissions) {
//             return res.status(400).json({
//                 message: "Role name and permissions are required."
//             });
//         }

//         // Check if role already exists
//         const existingRole = await user_roles.findOne({ where: { role } });
//         if (existingRole) {
//             return res.status(400).json({
//                 message: "Role already exists."
//             });
//         }

//         // Create role
//         const newRole = await user_roles.create({
//             role,
//             permissions  // comma-separated string ("view,edit,delete")
//         });

//         return res.status(201).json({
//             message: "User role created successfully.",
//             role: newRole
//         });
//     } catch (err) {
//         console.error("Error creating user role:", err);
//         return res.status(500).json({
//             message: "Internal server error."
//         });
//     }
// };

// module.exports = create_user_role;
const user_roles = require("../../models/user_roles");
const admin_log = require("../../models/admin_log");

const create_user_role = async (req, res) => {
    try {
        const { role, permissions } = req.body;
        const adminUserId = req.user?.user_id; // 🔥 Extract user ID from JWT middleware

        // Validate input
        if (!role || !permissions) {
            return res.status(400).json({
                message: "Role name and permissions are required."
            });
        }

        // Check if role already exists
        const existingRole = await user_roles.findOne({ where: { role } });
        if (existingRole) {
            return res.status(400).json({
                message: "Role already exists."
            });
        }

        // Create role
        const newRole = await user_roles.create({
            role,
            permissions  // comma-separated string ("view,edit,delete")
        });

        // 🔥 Create admin log entry
        await admin_log.create({
            user_id: adminUserId,
            action: "Create User Role",
            action_detail: JSON.stringify({
                created_role: role,
                permissions: permissions.split(",").map(p => p.trim())
            })
        });

        return res.status(201).json({
            message: "User role created successfully.",
            role: newRole
        });

    } catch (err) {
        console.error("Error creating user role:", err);
        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

module.exports = create_user_role;
