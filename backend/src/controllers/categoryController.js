const categoryService = require('../services/categoryService');
const { success } = require('../utils/response');

const categoryController = {
  async list(req, res, next) {
    try {
      const categories = await categoryService.findAll();
      success(res, categories);
    } catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try {
      const category = await categoryService.findById(req.params.id);
      success(res, category);
    } catch (err) { next(err); }
  },

  async create(req, res, next) {
    try {
      const category = await categoryService.create(req.body);
      success(res, category, 'Category created', 201);
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const category = await categoryService.update(req.params.id, req.body);
      success(res, category, 'Category updated');
    } catch (err) { next(err); }
  },

  async delete(req, res, next) {
    try {
      await categoryService.delete(req.params.id);
      success(res, null, 'Category deleted');
    } catch (err) { next(err); }
  },
};

module.exports = categoryController;
