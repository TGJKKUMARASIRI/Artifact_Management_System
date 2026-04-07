const express = require('express');
const login = require('../controllers/users/sign_in');
const router = express.Router();
const check_permission = require('../middleware/check_permission');
const authenticate = require('../middleware/auth');
const create_user = require('../controllers/users/create_user');
const login_admin = require('../controllers/users/sign_in_admin');
const get_users = require('../controllers/users/get_users');
const delete_user = require('../controllers/users/delete_user');
const update_user = require('../controllers/users/update_user');
const get_user_logs = require('../controllers/users/get_user_logs');

router.get('/', authenticate, get_users)
router.get('/:id/logs', authenticate, check_permission('account_view'), get_user_logs);
router.post('/login_admin', login_admin)
router.post('/login', login);
router.post('/newuser', authenticate, check_permission('account_create'), create_user);
router.delete('/:id', authenticate, check_permission('account_terminate'), delete_user);
router.post('/:id', authenticate, check_permission('account_edit'), update_user);

module.exports = router;