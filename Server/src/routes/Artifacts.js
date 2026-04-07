const express = require('express');
const getAllArtifacts = require('../controllers/artifacts/get_all_artifacts');
const { createArtifact, upload } = require('../controllers/artifacts/create_artifacts');
const {updateArtifact} = require('../controllers/artifacts/update_artifacts');
const searchVisual = require('../controllers/artifacts/search_visual');
const router = express.Router();
const authenticate = require('../middleware/auth');
const check_permission = require('../middleware/check_permission');
const { check_category_permission } = require('../middleware/check_category_permission');
const deleteArtifact = require('../controllers/artifacts/delete_artifacts');

router.post('/search', authenticate, getAllArtifacts);
// Added as POST since passing an image file via GET is not well-supported in standard practices
router.post('/search-visual', upload.single('image'), authenticate, searchVisual);
router.post("/", upload.fields([{ name: "artifact", maxCount: 1 }, { name: "rgpage", maxCount: 1 }]), authenticate, check_permission('artifact_edit'), createArtifact);
// router.put('/', authenticate, check_category_permission('update_artifact'), updateArtifact);
router.put("/update", upload.fields([{ name: "artifact", maxCount: 1 }, { name: "rgpage", maxCount: 1 },]), authenticate, check_permission('artifact_edit'), updateArtifact);
router.post('/delete',authenticate, deleteArtifact, check_permission('artifact_delete'));

module.exports = router;