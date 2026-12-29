import asyncHandler from 'express-async-handler';
import { ProductService } from '../services/ProductService.js';
import { sendSuccess } from '../../../utils/response.js';

export class ProductController {
  constructor(productService = new ProductService()) {
    this.productService = productService;
  }

  getProducts = asyncHandler(async (req, res) => {
    const { items, total, page, pages } = await this.productService.getProducts(req.query);
    return sendSuccess(res, items, 'Products fetched successfully', 200, { total, page, pages });
  });

  getProductById = asyncHandler(async (req, res) => {
    const product = await this.productService.getProductById(req.params.id);
    return sendSuccess(res, product, 'Product fetched successfully');
  });

  createProduct = asyncHandler(async (req, res) => {
    const productData = { ...req.body };
    
    // Parse JSON string fields if sent via FormData
    ['attributeOptions', 'specifications', 'media', 'highlights', 'features', 'images', 'variants'].forEach((field) => {
      if (typeof productData[field] === 'string') {
        try {
          productData[field] = JSON.parse(productData[field]);
        } catch (e) {}
      }
    });

    // Handle files uploaded on this request
    let uploadedImages = [];
    if (req.files && req.files.length > 0) {
      uploadedImages = req.files.map((file) => ({
        url: file.path || file.secure_url || file.url,
        isPrimary: false
      }));
    }

    // Initialize images if undefined
    if (!productData.images) {
      productData.images = [];
    }

    // Convert string array to objects
    if (Array.isArray(productData.images)) {
      productData.images = productData.images.map((img, idx) => {
        if (typeof img === 'string') {
          return { url: img, isPrimary: idx === 0 };
        }
        return img;
      });
    }

    // Append newly uploaded images
    productData.images = [...productData.images, ...uploadedImages];

    // Ensure at least one image is primary
    if (productData.images.length > 0 && !productData.images.some(img => img.isPrimary)) {
      productData.images[0].isPrimary = true;
    }

    // Normalize variants' images
    if (Array.isArray(productData.variants)) {
      productData.variants = productData.variants.map((v) => {
        if (Array.isArray(v.images)) {
          v.images = v.images.map((img, idx) => {
            if (typeof img === 'string') {
              return { url: img, isPrimary: idx === 0 };
            }
            return img;
          });
          if (v.images.length > 0 && !v.images.some(img => img.isPrimary)) {
            v.images[0].isPrimary = true;
          }
        }
        return v;
      });
    }

    const product = await this.productService.addProduct(productData);
    return sendSuccess(res, product, 'Product created successfully', 201);
  });

  updateProduct = asyncHandler(async (req, res) => {
    const productData = { ...req.body };
    
    // Parse JSON string fields if sent via FormData
    ['attributeOptions', 'specifications', 'media', 'highlights', 'features', 'images', 'variants'].forEach((field) => {
      if (typeof productData[field] === 'string') {
        try {
          productData[field] = JSON.parse(productData[field]);
        } catch (e) {}
      }
    });

    // Handle files uploaded on this request
    let uploadedImages = [];
    if (req.files && req.files.length > 0) {
      uploadedImages = req.files.map((file) => ({
        url: file.path || file.secure_url || file.url,
        isPrimary: false
      }));
    }

    // Normalize images structure
    if (productData.images && Array.isArray(productData.images)) {
      productData.images = productData.images.map((img, idx) => {
        if (typeof img === 'string') {
          return { url: img, isPrimary: idx === 0 };
        }
        return img;
      });
      productData.images = [...productData.images, ...uploadedImages];
    } else if (uploadedImages.length > 0) {
      productData.images = uploadedImages;
    }

    // Ensure at least one image is primary
    if (productData.images && productData.images.length > 0 && !productData.images.some(img => img.isPrimary)) {
      productData.images[0].isPrimary = true;
    }

    // Normalize variants' images
    if (Array.isArray(productData.variants)) {
      productData.variants = productData.variants.map((v) => {
        if (Array.isArray(v.images)) {
          v.images = v.images.map((img, idx) => {
            if (typeof img === 'string') {
              return { url: img, isPrimary: idx === 0 };
            }
            return img;
          });
          if (v.images.length > 0 && !v.images.some(img => img.isPrimary)) {
            v.images[0].isPrimary = true;
          }
        }
        return v;
      });
    }

    const product = await this.productService.updateProduct(req.params.id, productData);
    return sendSuccess(res, product, 'Product updated successfully');
  });

  deleteProduct = asyncHandler(async (req, res) => {
    await this.productService.removeProduct(req.params.id);
    return sendSuccess(res, null, 'Product deleted successfully');
  });
}

export default new ProductController();
