const bcrypt = require('bcrypt');
const Users = require('../../models/Users');
const admin_log = require("../../models/admin_log");

const create_user = async (req, res) => {
    try {
        const { name, email, password, role_id } = req.body;

        // check if the user already exists
        const existing_user = await Users.findOne({ where: { email } });
        if (existing_user) {
            return res.status(400).json({ message: 'Email already exists.' });
        }

        // create the user (password hashing already handled in model hook)
        const user = await Users.create({ name, email, password, role_id });

        // -----------------------------
        // 📝 ADMIN LOG: CREATE USER
        // -----------------------------
        const logDetails = { name, email, role_id, created_user_id: user.user_id };

        await admin_log.create({
            user_id: req.user.user_id,   // admin who performed action
            action: "Create User",
            action_detail: JSON.stringify(logDetails),
            action_user_id: user.user_id
        });
        // -----------------------------

        return res.status(201).json({
            message: 'User created successfully.',
            user
        });

    } catch (err) {
        console.error("Error creating user:", err);
        return res.status(500).json({ message: 'Internal server error.' });
    }
};

module.exports = create_user;
