const bcrypt = require('bcrypt');
const Users = require('../../models/Users');
const { generateToken } = require('../../utils/jwt');
const user_roles = require('../../models/user_roles');
const user_log = require("../../models/user_log");

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await Users.findOne({
            where: { email },
            include: [
                { model: user_roles, attributes: ['permissions'], as: 'user_role' }
            ]
        });
        if (!user) {
            // return res.status(401).json({ message: 'Invalid email or password' });
            return res.status(401).json({ message: 'Invalid email' });
        }

        const allowedPermissions = [
            "artifact_create",
            "artifact_edit",
            "artifact_delete",
            "artifact_view"
        ];

        const userPermissions = user.user_role.permissions
            ?.split(",")
            ?.map(p => p.trim());

        const hasRequiredPermission = userPermissions.some(p =>
            allowedPermissions.includes(p)
        );

        if (!hasRequiredPermission) {

            await user_log.create({
                user_id: user.user_id,
                action: "Login Failed - Insufficient Permissions",
                action_details: null
            });

            return res.status(403).json({
                message: "Access denied: You do not have required user permissions"
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {

            await user_log.create({
                user_id: user.user_id,
                action: "Login Failed - Invalid Password",
                action_details: null
            });

            return res.status(401).json({ message: 'Invalid email or password' });
            // return res.status(401).json({ message: 'Invalid password' });
        }

        if (!user.user_status) {

            await user_log.create({
                user_id: user.user_id,
                action: "Login Failed - Inactive Account",
                action_details: null
            });

            return res.status(403).json({ message: "Account is inactive. Please contact support." });
        }

        await user_log.create({
            user_id: user.user_id,
            action: "Login",
            action_details: null
        });

        const token = generateToken(user);
        return res.status(200).json({ message: 'Login Successful', token });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

module.exports = login;