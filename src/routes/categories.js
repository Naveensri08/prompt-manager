const express = require('express');
const router = express.Router();
const categoriesController = require('../controllers/categoriesController');
const validate = require('../middleware/validate');
const { categorySchema } = require('../validators/categorySchema');

router.get('/', categoriesController.getAllCategories);
router.post('/', validate(categorySchema), categoriesController.createCategory);
router.put('/:id', validate(categorySchema), categoriesController.updateCategory);
router.delete('/:id', categoriesController.deleteCategory);

module.exports = router;
