const express = require("express");
const router = express.Router();
const authenticate = require('../middleware/auth');

router.get("/me", authenticate, async (req, res) => {
    console.log("Authenticated user:", req.user);
    res.json({
        user_id: req.user.user_id,
        name: req.user.name,
        email: req.user.email,
        role_id: req.user.role_id,
        permissions: req.user.permissions,  // <-- comes from DB
    });
});

module.exports = router;
