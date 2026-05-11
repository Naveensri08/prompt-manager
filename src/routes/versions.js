const express = require('express');
const router = express.Router({ mergeParams: true }); // mergeParams to access :id from parent
const versionsController = require('../controllers/versionsController');

router.get('/', versionsController.getVersions);
router.post('/:vid/restore', versionsController.restoreVersion);

module.exports = router;
