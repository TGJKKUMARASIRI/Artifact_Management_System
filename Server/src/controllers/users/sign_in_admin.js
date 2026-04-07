const bcrypt = require('bcrypt');
const Users = require('../../models/Users');
const { generateToken } = require('../../utils/jwt');
const user_roles = require('../../models/user_roles');
const admin_log = require("../../models/admin_log");

const login_admin = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await Users.findOne({
            where: { email },
            include: [
                { model: user_roles, attributes: ['permissions', 'role'], as: 'user_role' }
            ]
        });

        if (!user) {
            return res.status(401).json({ message: 'Invalid email' });
        }

        // -----------------------------
        // 🔥 NEW PERMISSION LOGIN CHECK
        // -----------------------------
        const allowedPermissions = [
            "account_create",
            "account_edit",
            "account_terminate",
            "user_roll_manage"
        ];

        const userPermissions = user.user_role.permissions
            ?.split(",")
            ?.map(p => p.trim());

        const hasRequiredPermission = userPermissions.some(p =>
            allowedPermissions.includes(p)
        );

        if (!hasRequiredPermission) {

            await admin_log.create({
                user_id: user.user_id,
                action: "Login Failed - Insufficient Permissions",
                action_details: null
            });

            return res.status(403).json({
                message: "Access denied: You do not have required admin permissions"
            });
        }
        // -----------------------------

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {

            await admin_log.create({
                user_id: user.user_id,
                action: "Login Failed - Invalid Password",
                action_details: null
            });

            return res.status(401).json({ message: 'Invalid email or password' });
        }

        if (!user.user_status) {

            await admin_log.create({
                user_id: user.user_id,
                action: "Login Failed - Inactive Account",
                action_details: null
            });

            return res.status(403).json({ message: 'Account is inactive. Please contact support.' });
        }

        const token = generateToken(user);

        // -----------------------------
        // 📝 INSERT ADMIN LOG (LOGIN)
        // -----------------------------
        await admin_log.create({
            user_id: user.user_id,
            action: "Login",
            action_details: null
        });
        // -----------------------------

        return res.status(200).json({ message: 'Login Successful', token });

    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

module.exports = login_admin;
