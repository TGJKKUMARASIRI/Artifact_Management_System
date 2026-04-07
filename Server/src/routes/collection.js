const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const check_permission = require('../middleware/check_permission');
const create_collection = require('../controllers/collection/create_collection');
const edit_collection = require('../controllers/collection/edit_collection');
const get_collection = require('../controllers/collection/get_collection');

router.post('/create', authenticate, check_permission(['artifact_edit', 'artifact_create']), create_collection);
router.post('/update', authenticate, check_permission(['artifact_edit', 'artifact_create']), edit_collection);
router.post('/get', authenticate, check_permission(['artifact_edit', 'artifact_create']), get_collection);

module.exports = router;