const jwt = require("jsonwebtoken");
const  Users  = require("../models/Users");
const userRoles = require("../models/user_roles");

const authenticate = async (req, res, next) => {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await Users.findByPk(decoded.user_id, {
            include: [
                { model: userRoles, attributes: ["permissions"], as: 'user_role' }
            ]
        });

        if (!user) {
            return res.status(401).json({ message: "User not found" });
        }

        console.log("User Data:", JSON.stringify(user, null, 2));

        req.user = {
            user_id: user.user_id,
            name: user.name,
            email: user.email,
            role_id: user.role_id,
            permissions: user.user_role ? user.user_role.permissions : '',
        };

        // console.log("Decoded Token:", decoded);
        // console.log("User with Permissions:", req.user);

        next();
    } catch (err) {
        return res.status(401).json({ message: "Invalid token" });
    }
};

module.exports = authenticate;