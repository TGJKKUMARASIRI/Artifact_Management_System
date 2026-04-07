const express = require('express');
const router = express.Router();
const user_roles = require('../../models/user_roles');
const  Users = require('../../models/Users'); 

//get all users
const get_users = async (req, res) => {
    try {
        const users = await Users.findAll({
            attributes: { exclude: ['password'] },
            include: [{ model: user_roles, attributes: ["role"], as: 'user_role' }]
        });
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: "Error fetching users", err});
    }
};

module.exports = get_users;