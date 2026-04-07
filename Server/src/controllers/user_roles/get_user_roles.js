const express = require('express');
const router = express.Router();
const user_roles = require('../../models/user_roles');

//get all user roles
const get_user_roles = async (req, res) => {
    try {
        const user_role = await user_roles.findAll();
        res.json(user_role);
    } catch (err) {
        res.status(500).json({ message: "Error fetching user roles", err});
    }
};

module.exports = get_user_roles;