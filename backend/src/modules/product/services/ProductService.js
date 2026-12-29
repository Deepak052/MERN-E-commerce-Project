import { ProductRepository } from '../repositories/ProductRepository.js';
import Category from '../../../models/Category.js';
import Brand from '../../../models/Brand.js';

const escapeRegex = (str = '') => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export class ProductService {
  constructor(productRepo = new ProductRepository()) {
    this.productRepo = productRepo;
  }

  async getProducts(queryParams) {
    const pageSize = Number(queryParams.limit) || 12;
    const page = Number(queryParams.page) || 1;

    let query = { isActive: true };

    const searchTerm = (queryParams.search || queryParams.q || '').trim();
    if (searchTerm) {
      const regex = new RegExp(escapeRegex(searchTerm), 'i');
      const [matchingCategories, matchingBrands] = await Promise.all([
        Category.find({ $or: [{ name: regex }, { slug: regex }] }).select('_id'),
        Brand.find({ $or: [{ name: regex }, { slug: regex }] }).select('_id'),
      ]);

      const orConditions = [
        { name: regex },
        { shortDescription: regex },
        { description: regex },
        { sku: regex },
      ];

      if (matchingCategories.length > 0) {
        orConditions.push({ category: { $in: matchingCategories.map((c) => c._id) } });
      }
      if (matchingBrands.length > 0) {
        orConditions.push({ brand: { $in: matchingBrands.map((b) => b._id) } });
      }

      query.$or = orConditions;
    }

    if (queryParams.category) {
      // Find category by ID or Slug
      const categoryDoc = await Category.findOne({
        $or: [
          { slug: queryParams.category },
          { name: queryParams.category }
        ]
      });

      if (categoryDoc) {
        // Recursively fetch all subcategory IDs
        const getSubcategoryIds = async (parentId) => {
          const children = await Category.find({ parentCategory: parentId });
          let ids = children.map(c => c._id);
          for (const child of children) {
            const subIds = await getSubcategoryIds(child._id);
            ids = ids.concat(subIds);
          }
          return ids;
        };

        const subcategoryIds = await getSubcategoryIds(categoryDoc._id);
        query.category = { $in: [categoryDoc._id, ...subcategoryIds] };
      } else {
        // Fallback directly to category parameter value if document not found in DB
        query.category = queryParams.category;
      }
    }

    if (queryParams.minPrice || queryParams.maxPrice) {
      query.price = {};
      if (queryParams.minPrice) query.price.$gte = Number(queryParams.minPrice);
      if (queryParams.maxPrice) query.price.$lte = Number(queryParams.maxPrice);
    }

    return await this.productRepo.find(query, { limit: pageSize, page });
  }

  async getProductById(id) {
    const product = await this.productRepo.findById(id);
    if (!product) {
      throw new Error('Product not found.');
    }
    return product;
  }

  async addProduct(productData) {
    if (!productData.variants || productData.variants.length === 0) {
      if (productData.attributeOptions && Object.keys(productData.attributeOptions).length > 0) {
        const cartesianProduct = (obj) => {
          return Object.entries(obj).reduce((acc, [key, values]) => {
            return acc.flatMap((d) => values.map((v) => ({ ...d, [key]: v })));
          }, [{}]);
        };

        const combinations = cartesianProduct(productData.attributeOptions);
        productData.variants = combinations.map((combo, idx) => ({
          sku: `${productData.sku || 'PROD'}-${idx + 1}`,
          price: productData.price || 0,
          stock: 0,
          attributes: combo,
          isActive: true,
        }));
      }
    }
    return await this.productRepo.create(productData);
  }

  async updateProduct(id, productData) {
    await this.getProductById(id); // Throws if not found
    return await this.productRepo.update(id, productData);
  }

  async removeProduct(id) {
    await this.getProductById(id);
    return await this.productRepo.delete(id);
  }
}

export default new ProductService();
