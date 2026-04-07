const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const check_permission = require('../middleware/check_permission');
const create_museum = require('../controllers/museum/create_museum');
const edit_museum = require('../controllers/museum/edit_museum');
const get_museum = require('../controllers/museum/get_museum');

router.post('/create', authenticate, check_permission(['artifact_edit', 'artifact_create']), create_museum);
router.post('/update', authenticate, check_permission(['artifact_edit']), edit_museum);
router.post('/get', authenticate, check_permission(['artifact_view']), get_museum);

module.exports = router;