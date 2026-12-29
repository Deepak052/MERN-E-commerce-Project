import Product from '../../../models/Product.js';

export class ProductRepository {
  async find(query = {}, options = {}) {
    const { limit = 12, page = 1, sort = { createdAt: -1 } } = options;
    const skip = (page - 1) * limit;

    const items = await Product.find(query)
      .populate('category', 'name slug parentCategory')
      .populate('brand', 'name logo')
      .sort(sort)
      .limit(limit)
      .skip(skip);

    const total = await Product.countDocuments(query);

    return { items, total, page, pages: Math.ceil(total / limit) };
  }

  async findById(id) {
    return await Product.findById(id)
      .populate({
        path: 'category',
        populate: {
          path: 'parentCategory',
          populate: { path: 'parentCategory' } // Populates up to 3 levels recursively for breadcrumbs
        }
      })
      .populate('brand');
  }

  async create(data) {
    return await Product.create(data);
  }

  async update(id, data) {
    return await Product.findByIdAndUpdate(id, data, { new: true });
  }

  async delete(id) {
    return await Product.findByIdAndDelete(id);
  }
}

export default new ProductRepository();
