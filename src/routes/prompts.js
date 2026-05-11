const express = require('express');
const router = express.Router();
const promptsController = require('../controllers/promptsController');
const validate = require('../middleware/validate');
const { promptSchema } = require('../validators/promptSchema');

router.get('/', promptsController.getAllPrompts);
router.get('/:id', promptsController.getPrompt);
router.post('/', validate(promptSchema), promptsController.createPrompt);
router.put('/:id', validate(promptSchema), promptsController.updatePrompt);
router.delete('/:id', promptsController.deletePrompt);
router.post('/:id/copy', promptsController.copyPrompt);
router.patch('/:id/favourite', promptsController.toggleFavourite);

// Nested routes for versions
const versionsRoutes = require('./versions');
router.use('/:id/versions', versionsRoutes);

module.exports = router;
