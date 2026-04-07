const jwt = require('jsonwebtoken');
require('dotenv').config();

const generateToken = (user) => {
    const payload = {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        role_id: user.role_id,
        // permissions: user.permissions,
    };
    return jwt.sign(payload, process.env.JWT_SECRET, {expiresIn: '1h'});
};

const verifyToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return null;
    }
};

module.exports = { generateToken, verifyToken };