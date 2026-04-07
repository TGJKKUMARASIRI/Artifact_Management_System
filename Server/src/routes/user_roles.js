const express = require('express');
const router = express.Router();
const check_permission = require('../middleware/check_permission');
const authenticate = require('../middleware/auth');
const get_user_roles = require('../controllers/user_roles/get_user_roles');
const create_user_role = require('../controllers/user_roles/create_user_role');
const update_user_role = require('../controllers/user_roles/update_user_role');

router.get('/', authenticate, get_user_roles)
router.post("/create_user", authenticate, check_permission('user_role_manage'), create_user_role);
router.post("/update", authenticate, check_permission('user_role_manage'), update_user_role);

module.exports = router;