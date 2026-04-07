const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const check_permission = require('../middleware/check_permission');
const create_object_type = require('../controllers/object_type/create_object_type');
const edit_object_type = require('../controllers/object_type/edit_object_type');
const get_object_type = require('../controllers/object_type/get_object_type');

router.post('/create', authenticate, check_permission(['artifact_edit', 'artifact_create']), create_object_type);
router.post('/update', authenticate, check_permission(['artifact_edit', 'artifact_create']), edit_object_type);
router.post('/get', authenticate, check_permission(['artifact_edit', 'artifact_create']), get_object_type);

module.exports = router;