const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const create_catagory = require('../controllers/catagory/create_catagory');
const check_permission = require('../middleware/check_permission');
const edit_catagory = require('../controllers/catagory/edit_catagory');
const get_catagory = require('../controllers/catagory/get_catagory');

router.post('/create', authenticate, check_permission('artifact_edit'), create_catagory);
router.post('/update', authenticate, check_permission('artifact_edit'), edit_catagory);
router.post('/get', authenticate, check_permission('artifact_edit'), get_catagory);

module.exports = router;