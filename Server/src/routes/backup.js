const express = require('express');
const router = express.Router();
const check_permission = require('../middleware/check_permission');
const authenticate = require('../middleware/auth');
const create_backup = require('../controllers/backup/create_backup');

// You can add a permission specifically for backups if you like, e.g., 'system_admin'
router.post('/sync', authenticate, create_backup);

module.exports = router;