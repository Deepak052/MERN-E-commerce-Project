import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import { seedSuperadmin } from './seedSuperadmin.js';
import AdminUser from '../models/AdminUser.js';
import Role from '../models/Role.js';
import User from '../models/User.js';
import StoreSettings from '../models/StoreSettings.js';
import Warehouse from '../models/Warehouse.js';
import Category from '../models/Category.js';
import Brand from '../models/Brand.js';
import Attribute from '../models/Attribute.js';
import Product from '../models/Product.js';
import Banner from '../models/Banner.js';
import Coupon from '../models/Coupon.js';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import Review from '../models/Review.js';
import InventoryLog from '../models/InventoryLog.js';

const upsertCategory = async (data) => {
  let doc = await Category.findOne({ slug: data.slug });
  if (!doc) {
    doc = await Category.create(data);
  }
  return doc;
};

const upsertBrand = async (data) => {
  let doc = await Brand.findOne({ slug: data.slug });
  if (!doc) {
    doc = await Brand.create(data);
  }
  return doc;
};

const upsertAttribute = async (data) => {
  let doc = await Attribute.findOne({ code: data.code });
  if (!doc) {
    doc = await Attribute.create(data);
  }
  return doc;
};

const upsertWarehouse = async (data) => {
  let doc = await Warehouse.findOne({ code: data.code });
  if (!doc) {
    doc = await Warehouse.create(data);
  }
  return doc;
};

const upsertAdmin = async ({ name, email, password, role, permissions, roleRef }) => {
  let doc = await AdminUser.findOne({ email: email.toLowerCase() });
  if (!doc) {
    doc = await AdminUser.create({
      name,
      email: email.toLowerCase(),
      passwordHash: password,
      role,
      roleRef,
      permissions,
      isActive: true,
    });
  }
  return doc;
};

const upsertCustomer = async (data) => {
  let doc = await User.findOne({ email: data.email.toLowerCase() });
  if (!doc) {
    doc = await User.create({
      ...data,
      email: data.email.toLowerCase(),
      passwordHash: data.password,
      role: 'customer',
      isEmailVerified: true,
    });
  } else {
    let changed = false;
    if (!doc.phone && data.phone) {
      doc.phone = data.phone;
      changed = true;
    }
    if ((!doc.addresses || doc.addresses.length === 0) && Array.isArray(data.addresses) && data.addresses.length > 0) {
      doc.addresses = data.addresses;
      changed = true;
    }
    if (changed) {
      await doc.save();
    }
  }
  return doc;
};

const upsertProduct = async (data) => {
  let doc = await Product.findOne({ slug: data.slug });
  if (!doc) {
    doc = await Product.create(data);
  }
  return doc;
};

const seedDemoData = async () => {
  try {
    console.log('🌱 Starting ShopSphere Demo Data Seed...');
    await connectDB();

    // 1. Permissions, Roles & SuperAdmin
    await seedSuperadmin();
    const adminRole = await Role.findOne({ name: 'admin' });
    const employeeRole = await Role.findOne({ name: 'employee' });

    // 2. Store Settings
    let settings = await StoreSettings.findOne();
    if (!settings) {
      settings = await StoreSettings.create({
        storeName: 'ShopSphere Demo Store',
        contactEmail: 'support@shopsphere.com',
        contactPhone: '+91-9876543210',
        address: '42 MG Road, Bengaluru, Karnataka 560001, India',
        socialLinks: {
          facebook: 'https://facebook.com/shopsphere',
          instagram: 'https://instagram.com/shopsphere',
          twitter: 'https://twitter.com/shopsphere',
        },
        smsEnabled: false,
        currency: 'INR',
        taxPercentage: 18,
        shippingFlatFee: 99,
      });
    } else if (settings.currency !== 'INR') {
      settings.currency = 'INR';
      await settings.save();
    }
    console.log('✅ Store settings ready.');

    // 3. Admin & Staff Accounts
    const storeAdmin = await upsertAdmin({
      name: 'Store Admin',
      email: 'admin@shopsphere.com',
      password: 'admin123',
      role: 'admin',
      roleRef: adminRole?._id,
      permissions: [],
    });

    await upsertAdmin({
      name: 'Operations Staff',
      email: 'staff@shopsphere.com',
      password: 'staff123',
      role: 'employee',
      roleRef: employeeRole?._id,
      permissions: ['products:view', 'categories:view', 'orders:view', 'orders:update'],
    });
    console.log('✅ Admin & staff accounts ready.');

    // 4. Demo Customers
    const alice = await upsertCustomer({
      name: 'Alice Sharma',
      email: 'alice@example.com',
      password: 'password123',
      phone: '+91-9811122233',
      addresses: [
        {
          label: 'Home',
          fullName: 'Alice Sharma',
          line1: '12B Indiranagar 100 Feet Rd',
          line2: 'Near Metro Station',
          city: 'Bengaluru',
          state: 'Karnataka',
          pincode: '560038',
          country: 'India',
          phone: '+91-9811122233',
          isDefault: true,
        },
        {
          label: 'Office',
          fullName: 'Alice Sharma',
          line1: 'Tech Park Tower B, Floor 5',
          line2: 'Outer Ring Road',
          city: 'Bengaluru',
          state: 'Karnataka',
          pincode: '560103',
          country: 'India',
          phone: '+91-9811122233',
          isDefault: false,
        },
      ],
    });

    const bob = await upsertCustomer({
      name: 'Bob Patel',
      email: 'bob@example.com',
      password: 'password123',
      phone: '+91-9822233344',
      addresses: [
        {
          label: 'Home',
          fullName: 'Bob Patel',
          line1: '404 Bandra West Linking Rd',
          line2: 'Opposite National College',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400050',
          country: 'India',
          phone: '+91-9822233344',
          isDefault: true,
        },
        {
          label: 'Office',
          fullName: 'Bob Patel',
          line1: 'One BKC, Wing A, Level 8',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400051',
          country: 'India',
          phone: '+91-9822233344',
          isDefault: false,
        },
      ],
    });

    const carol = await upsertCustomer({
      name: 'Carol Verma',
      email: 'carol@example.com',
      password: 'password123',
      phone: '+91-9833344455',
      addresses: [
        {
          label: 'Home',
          fullName: 'Carol Verma',
          line1: '27 Connaught Place Block C',
          line2: 'Inner Circle',
          city: 'New Delhi',
          state: 'Delhi',
          pincode: '110001',
          country: 'India',
          phone: '+91-9833344455',
          isDefault: true,
        },
      ],
    });
    console.log('✅ Demo customer accounts ready.');

    // 5. Warehouses
    const mumbaiWH = await upsertWarehouse({
      name: 'Mumbai Central Hub',
      code: 'mum-01',
      address: 'Plot 14, Bhiwandi Logistics Park, Mumbai, MH 421302',
      contactEmail: 'mumbai-wh@shopsphere.com',
      isActive: true,
    });
    const delhiWH = await upsertWarehouse({
      name: 'Delhi North Hub',
      code: 'del-01',
      address: 'Sector 18, Gurugram Industrial Area, HR 122015',
      contactEmail: 'delhi-wh@shopsphere.com',
      isActive: true,
    });
    console.log('✅ Warehouses ready.');

    // 6. Categories & Subcategories
    const electronics = await upsertCategory({
      name: 'Electronics',
      slug: 'electronics',
      description: 'Smart gadgets, audio gear, and everyday tech.',
      thumbnail: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600&q=80',
      featured: true,
      sortOrder: 1,
    });
    const fashion = await upsertCategory({
      name: 'Fashion',
      slug: 'fashion',
      description: 'Modern apparel and wardrobe essentials.',
      thumbnail: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=600&q=80',
      featured: true,
      sortOrder: 2,
    });
    const footwear = await upsertCategory({
      name: 'Footwear',
      slug: 'footwear',
      description: 'Performance sneakers and casual shoes.',
      thumbnail: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
      featured: true,
      sortOrder: 3,
    });
    const homeKitchen = await upsertCategory({
      name: 'Home & Kitchen',
      slug: 'home-kitchen',
      description: 'Minimalist decor, lighting, and kitchen essentials.',
      thumbnail: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600&q=80',
      featured: true,
      sortOrder: 4,
    });
    const accessories = await upsertCategory({
      name: 'Accessories',
      slug: 'accessories',
      description: 'Watches, bags, sunglasses, and everyday carry.',
      thumbnail: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
      featured: false,
      sortOrder: 5,
    });
    const beauty = await upsertCategory({
      name: 'Beauty & Care',
      slug: 'beauty-care',
      description: 'Skincare, grooming, and personal wellness.',
      thumbnail: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80',
      featured: false,
      sortOrder: 6,
    });
    const headphones = await upsertCategory({
      name: 'Headphones',
      slug: 'headphones',
      parentCategory: electronics._id,
      description: 'Wireless, noise-cancelling, and studio headphones.',
      thumbnail: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',
      sortOrder: 7,
    });
    const smartphones = await upsertCategory({
      name: 'Smartphones',
      slug: 'smartphones',
      parentCategory: electronics._id,
      description: 'Latest flagship and budget smartphones.',
      thumbnail: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80',
      sortOrder: 8,
    });
    console.log('✅ Categories ready.');

    // 7. Brands
    const apexTech = await upsertBrand({
      name: 'ApexTech',
      slug: 'apextech',
      description: 'Precision consumer electronics and audio engineering.',
      country: 'Japan',
      website: 'https://apextech.example.com',
      featured: true,
    });
    const urbanStride = await upsertBrand({
      name: 'UrbanStride',
      slug: 'urbanstride',
      description: 'Comfort-first sneakers built for city movement.',
      country: 'India',
      website: 'https://urbanstride.example.com',
      featured: true,
    });
    const lumenHome = await upsertBrand({
      name: 'LumenHome',
      slug: 'lumenhome',
      description: 'Warm, functional homeware and smart lighting.',
      country: 'Sweden',
      website: 'https://lumenhome.example.com',
      featured: true,
    });
    const novaWear = await upsertBrand({
      name: 'NovaWear',
      slug: 'novawear',
      description: 'Timeless silhouettes with breathable organic fabrics.',
      country: 'India',
      website: 'https://novawear.example.com',
      featured: false,
    });
    const pureGlow = await upsertBrand({
      name: 'PureGlow',
      slug: 'pureglow',
      description: 'Dermatologist-tested clean skincare essentials.',
      country: 'South Korea',
      website: 'https://pureglow.example.com',
      featured: false,
    });
    console.log('✅ Brands ready.');

    // 8. Attributes
    await upsertAttribute({
      name: 'Color',
      code: 'color',
      type: 'color',
      options: ['Black', 'White', 'Navy', 'Olive', 'Silver', 'Rose Gold'],
    });
    await upsertAttribute({
      name: 'Size',
      code: 'size',
      type: 'select',
      options: ['XS', 'S', 'M', 'L', 'XL', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
    });
    await upsertAttribute({
      name: 'Storage',
      code: 'storage',
      type: 'select',
      options: ['128GB', '256GB', '512GB'],
    });
    await upsertAttribute({
      name: 'Material',
      code: 'material',
      type: 'text',
      options: [],
    });
    console.log('✅ Attributes ready.');

    // 9. Products (10 realistic products across categories)
    const productDefs = [
      {
        name: 'ApexTech QuietWave Pro ANC Headphones',
        slug: 'apextech-quietwave-pro-anc-headphones',
        shortDescription: 'Active noise cancelling wireless headphones with 40-hour battery life.',
        description:
          'Experience studio-grade audio anywhere with QuietWave Pro. Featuring hybrid ANC, multipoint Bluetooth 5.3, plush memory-foam earcups, and fast USB-C charging.',
        highlights: ['40-hour battery', 'Hybrid ANC', 'Multipoint Bluetooth 5.3', 'USB-C fast charge'],
        features: ['Foldable travel design', 'Clear-voice beam microphones', 'Low-latency gaming mode'],
        category: headphones._id,
        brand: apexTech._id,
        price: 8999,
        discountPrice: 6999,
        costPrice: 4500,
        sku: 'AT-QW-001',
        stock: 45,
        status: 'published',
        visibility: 'public',
        images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80'],
        specifications: { Driver: '40mm Neodymium', Weight: '250g', Connectivity: 'Bluetooth 5.3 / 3.5mm' },
        variants: [
          {
            sku: 'AT-QW-001-BLK',
            price: 6999,
            salePrice: 6999,
            costPrice: 4500,
            attributes: { color: 'Black' },
            stock: 25,
            warehouseStocks: [{ warehouse: mumbaiWH._id, available: 15 }, { warehouse: delhiWH._id, available: 10 }],
          },
          {
            sku: 'AT-QW-001-SLV',
            price: 7299,
            salePrice: 7299,
            costPrice: 4600,
            attributes: { color: 'Silver' },
            stock: 20,
            warehouseStocks: [{ warehouse: mumbaiWH._id, available: 10 }, { warehouse: delhiWH._id, available: 10 }],
          },
        ],
      },
      {
        name: 'ApexTech AeroPhone X1 5G',
        slug: 'apextech-aerophone-x1-5g',
        shortDescription: '6.7-inch 120Hz AMOLED flagship with triple 50MP camera system.',
        description:
          'Engineered for speed and photography, the AeroPhone X1 features an ultra-bright AMOLED display, vapor-chamber cooling, all-day 5000mAh battery, and 67W fast charging.',
        highlights: ['6.7" 120Hz AMOLED', '50MP OIS triple camera', '5000mAh battery', '5G Dual SIM'],
        category: smartphones._id,
        brand: apexTech._id,
        price: 39999,
        discountPrice: 34999,
        costPrice: 28000,
        sku: 'AT-AX1-001',
        stock: 22,
        status: 'published',
        visibility: 'public',
        images: ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80'],
        specifications: { Display: '6.7" AMOLED 120Hz', Battery: '5000mAh', Charging: '67W Fast Charge' },
        variants: [
          {
            sku: 'AT-AX1-128-BLK',
            price: 34999,
            attributes: { color: 'Black', storage: '128GB' },
            stock: 12,
            warehouseStocks: [{ warehouse: mumbaiWH._id, available: 7 }, { warehouse: delhiWH._id, available: 5 }],
          },
          {
            sku: 'AT-AX1-256-SLV',
            price: 38999,
            attributes: { color: 'Silver', storage: '256GB' },
            stock: 10,
            warehouseStocks: [{ warehouse: mumbaiWH._id, available: 5 }, { warehouse: delhiWH._id, available: 5 }],
          },
        ],
      },
      {
        name: 'UrbanStride CloudRun Sneakers',
        slug: 'urbanstride-cloudrun-sneakers',
        shortDescription: 'Breathable knit running sneakers with responsive foam midsole.',
        description:
          'Built for daily runs and weekend walks, CloudRun combines an airy engineered mesh upper with dual-density cushioning and a high-grip rubber outsole.',
        highlights: ['Breathable knit upper', 'Dual-density cushioning', 'Anti-slip sole'],
        category: footwear._id,
        brand: urbanStride._id,
        price: 4499,
        discountPrice: 3499,
        costPrice: 1900,
        sku: 'US-CR-001',
        stock: 60,
        status: 'published',
        visibility: 'public',
        images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80'],
        specifications: { Material: 'Engineered Mesh', Sole: 'EVA + Rubber', Care: 'Wipe clean' },
        variants: [
          { sku: 'US-CR-UK8-BLK', price: 3499, attributes: { color: 'Black', size: 'UK 8' }, stock: 20 },
          { sku: 'US-CR-UK9-BLK', price: 3499, attributes: { color: 'Black', size: 'UK 9' }, stock: 20 },
          { sku: 'US-CR-UK10-WHT', price: 3499, attributes: { color: 'White', size: 'UK 10' }, stock: 20 },
        ],
      },
      {
        name: 'NovaWear Classic Cotton Overshirt',
        slug: 'novawear-classic-cotton-overshirt',
        shortDescription: 'Heavyweight 100% organic cotton twill overshirt for effortless layering.',
        description:
          'A versatile staple crafted from brushed organic cotton twill. Designed with relaxed shoulders, matte corozo buttons, and dual chest pockets.',
        highlights: ['100% organic cotton', 'Relaxed fit', 'Pre-shrunk finish'],
        category: fashion._id,
        brand: novaWear._id,
        price: 2499,
        discountPrice: 1999,
        costPrice: 950,
        sku: 'NW-OS-001',
        stock: 50,
        status: 'published',
        visibility: 'public',
        images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80'],
        specifications: { Material: 'Organic Cotton Twill', Fit: 'Relaxed', Wash: 'Machine wash cold' },
        variants: [
          { sku: 'NW-OS-M-OLV', price: 1999, attributes: { color: 'Olive', size: 'M' }, stock: 20 },
          { sku: 'NW-OS-L-NVY', price: 1999, attributes: { color: 'Navy', size: 'L' }, stock: 18 },
          { sku: 'NW-OS-XL-BLK', price: 1999, attributes: { color: 'Black', size: 'XL' }, stock: 12 },
        ],
      },
      {
        name: 'NovaWear Everyday Denim Jacket',
        slug: 'novawear-everyday-denim-jacket',
        shortDescription: 'Mid-weight selvedge-inspired denim jacket with classic tailoring.',
        description:
          'Clean vintage silhouette reinforced with antique brass rivets and soft brushed interior seams for all-season comfort.',
        highlights: ['Mid-weight denim', 'Four-pocket layout', 'All-season layering'],
        category: fashion._id,
        brand: novaWear._id,
        price: 3999,
        discountPrice: 3199,
        costPrice: 1600,
        sku: 'NW-DJ-001',
        stock: 30,
        status: 'published',
        visibility: 'public',
        images: ['https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80'],
        specifications: { Material: '98% Cotton, 2% Elastane', Fit: 'Regular' },
      },
      {
        name: 'LumenHome Minimalist Desk Lamp',
        slug: 'lumenhome-minimalist-desk-lamp',
        shortDescription: 'Dimmable LED aluminum desk lamp with warm-to-daylight color modes.',
        description:
          'Upgrade your workspace with flicker-free eye-care illumination. Touch slider dims smoothly from 10% to 100% across three color temperatures.',
        highlights: ['3 color modes', 'Stepless touch dimmer', 'Brushed aluminum body'],
        category: homeKitchen._id,
        brand: lumenHome._id,
        price: 2999,
        discountPrice: 2299,
        costPrice: 1100,
        sku: 'LH-DL-001',
        stock: 35,
        status: 'published',
        visibility: 'public',
        images: ['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80'],
        specifications: { Power: '12W LED', Material: 'Anodized Aluminum', Warranty: '2 Years' },
      },
      {
        name: 'LumenHome Matte Ceramic Pour-Over Set',
        slug: 'lumenhome-matte-ceramic-pour-over-set',
        shortDescription: 'Handcrafted stoneware coffee dripper and carafe for 2-4 cups.',
        description:
          'Brew balanced, aromatic filter coffee every morning with a heat-retaining ceramic dripper and double-walled carafe.',
        highlights: ['Dishwasher safe', '600ml capacity', 'Includes 40 paper filters'],
        category: homeKitchen._id,
        brand: lumenHome._id,
        price: 1899,
        discountPrice: 1499,
        costPrice: 700,
        sku: 'LH-PO-001',
        stock: 40,
        status: 'published',
        visibility: 'public',
        images: ['https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=800&q=80'],
        specifications: { Capacity: '600ml', Material: 'Stoneware Ceramic' },
      },
      {
        name: 'ApexTech Chrono S2 Smartwatch',
        slug: 'apextech-chrono-s2-smartwatch',
        shortDescription: 'Slim AMOLED fitness watch with GPS, SpO2 tracking, and 10-day battery.',
        description:
          'Track workouts, sleep stages, heart rate, and notifications effortlessly in a lightweight 5ATM water-resistant casing.',
        highlights: ['Built-in GPS', '10-day battery life', '5ATM water resistant'],
        category: accessories._id,
        brand: apexTech._id,
        price: 5999,
        discountPrice: 4499,
        costPrice: 2500,
        sku: 'AT-CS2-001',
        stock: 38,
        status: 'published',
        visibility: 'public',
        images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80'],
        specifications: { Display: '1.43" AMOLED', WaterResistance: '5ATM', Battery: 'Up to 10 days' },
      },
      {
        name: 'UrbanStride Commuter Backpack 24L',
        slug: 'urbanstride-commuter-backpack-24l',
        shortDescription: 'Water-resistant everyday backpack with padded 16-inch laptop sleeve.',
        description:
          'Designed for daily commuters and weekend travelers with quick-access tech pockets, luggage pass-through strap, and breathable back padding.',
        highlights: ['16" laptop sleeve', 'Water-resistant fabric', '24L capacity'],
        category: accessories._id,
        brand: urbanStride._id,
        price: 2799,
        discountPrice: 2199,
        costPrice: 1050,
        sku: 'US-BP-001',
        stock: 28,
        status: 'published',
        visibility: 'public',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'],
        specifications: { Capacity: '24L', LaptopFit: 'Up to 16 inches', Material: 'Recycled Polyester' },
      },
      {
        name: 'PureGlow HydraBalance Vitamin C Serum',
        slug: 'pureglow-hydrabalance-vitamin-c-serum',
        shortDescription: '10% Vitamin C + Hyaluronic Acid brightening daily serum (30ml).',
        description:
          'Lightweight, non-sticky botanical serum formulated to boost radiance, even skin tone, and lock in lasting hydration for all skin types.',
        highlights: ['10% Vitamin C', 'Fragrance-free', 'Dermatologist tested'],
        category: beauty._id,
        brand: pureGlow._id,
        price: 1299,
        discountPrice: 999,
        costPrice: 380,
        sku: 'PG-VC-001',
        stock: 75,
        status: 'published',
        visibility: 'public',
        images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80'],
        specifications: { Volume: '30ml', SkinType: 'All skin types' },
      },
    ];

    const products = [];
    for (const def of productDefs) {
      products.push(await upsertProduct(def));
    }
    const [pHeadphones, pPhone, pSneakers, pOvershirt, pJacket, pLamp, pCoffee, pWatch, pBackpack, pSerum] = products;
    console.log(`✅ ${products.length} products ready.`);

    // 10. Banners
    const bannerDefs = [
      {
        title: 'New Season Tech & Style',
        image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1400&q=80',
        link: '/search',
        position: 'hero',
        isActive: true,
        sortOrder: 1,
      },
      {
        title: 'Audio Upgrade — Flat 20% Off',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1400&q=80',
        link: '/categories',
        position: 'hero',
        isActive: true,
        sortOrder: 2,
      },
      {
        title: 'Upgrade Your Home Workspace',
        image: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=1400&q=80',
        link: '/search?q=lamp',
        position: 'hero',
        isActive: true,
        sortOrder: 3,
      },
    ];
    for (const b of bannerDefs) {
      const exists = await Banner.findOne({ title: b.title });
      if (!exists) {
        await Banner.create(b);
      }
    }
    console.log('✅ Banners ready.');

    // 11. Coupons
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    const couponDefs = [
      {
        code: 'WELCOME10',
        type: 'percentage',
        value: 10,
        minOrderValue: 500,
        maxDiscountAmount: 500,
        usageLimitTotal: 500,
        usageLimitPerUser: 1,
        validFrom: new Date(),
        validUntil: nextYear,
        isActive: true,
      },
      {
        code: 'FLAT200',
        type: 'flat',
        value: 200,
        minOrderValue: 1000,
        usageLimitTotal: 300,
        usageLimitPerUser: 2,
        validFrom: new Date(),
        validUntil: nextYear,
        isActive: true,
      },
      {
        code: 'FESTIVE20',
        type: 'percentage',
        value: 20,
        minOrderValue: 2000,
        maxDiscountAmount: 1000,
        usageLimitTotal: 200,
        usageLimitPerUser: 1,
        validFrom: new Date(),
        validUntil: nextYear,
        isActive: true,
      },
    ];
    let welcomeCoupon;
    for (const c of couponDefs) {
      let existing = await Coupon.findOne({ code: c.code });
      if (!existing) existing = await Coupon.create(c);
      if (c.code === 'WELCOME10') welcomeCoupon = existing;
    }
    console.log('✅ Coupons ready.');

    // 12. Wishlists
    if (!alice.wishlist || alice.wishlist.length === 0) {
      alice.wishlist = [pHeadphones._id, pLamp._id, pSerum._id];
      await alice.save();
    }
    if (!bob.wishlist || bob.wishlist.length === 0) {
      bob.wishlist = [pSneakers._id, pWatch._id];
      await bob.save();
    }

    // 13. Sample Cart for Alice
    const existingCart = await Cart.findOne({ user: alice._id });
    if (!existingCart) {
      await Cart.create({
        user: alice._id,
        items: [
          { product: pCoffee._id, quantity: 1, priceAtAdd: pCoffee.discountPrice || pCoffee.price },
          { product: pSerum._id, quantity: 2, priceAtAdd: pSerum.discountPrice || pSerum.price },
        ],
      });
    }
    console.log('✅ Wishlists & demo cart ready.');

    // 14. Sample Orders
    const daysFromNow = (d) => {
      const dt = new Date();
      dt.setDate(dt.getDate() + d);
      return dt;
    };
    const orderDefs = [
      {
        orderNumber: 'SS-DEMO-1001',
        user: alice._id,
        items: [
          {
            product: pHeadphones._id,
            name: pHeadphones.name,
            price: pHeadphones.discountPrice,
            quantity: 1,
            image: pHeadphones.images[0],
            sku: 'AT-QW-001-BLK',
          },
        ],
        shippingAddress: {
          fullName: alice.name,
          line1: '12B Indiranagar 100 Feet Rd',
          line2: 'Near Metro Station',
          city: 'Bengaluru',
          state: 'Karnataka',
          pincode: '560038',
          country: 'India',
          phone: alice.phone,
        },
        subtotal: 6999,
        discount: 500,
        couponApplied: welcomeCoupon?._id,
        shippingFee: 0,
        total: 6499,
        paymentStatus: 'paid',
        paymentMethod: 'razorpay',
        orderStatus: 'delivered',
        estimatedDeliveryDate: daysFromNow(-1),
        statusHistory: [
          { status: 'placed', note: 'Order placed by customer' },
          { status: 'confirmed', note: 'Payment verified' },
          { status: 'shipped', note: 'Dispatched from Mumbai Central Hub' },
          { status: 'delivered', note: 'Delivered to customer' },
        ],
      },
      {
        orderNumber: 'SS-DEMO-1002',
        user: bob._id,
        items: [
          {
            product: pSneakers._id,
            name: pSneakers.name,
            price: pSneakers.discountPrice,
            quantity: 1,
            image: pSneakers.images[0],
            sku: 'US-CR-UK9-BLK',
          },
          {
            product: pOvershirt._id,
            name: pOvershirt.name,
            price: pOvershirt.discountPrice,
            quantity: 1,
            image: pOvershirt.images[0],
            sku: 'NW-OS-L-NVY',
          },
        ],
        shippingAddress: {
          fullName: bob.name,
          line1: '404 Bandra West Linking Rd',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400050',
          country: 'India',
          phone: bob.phone,
        },
        subtotal: 5498,
        discount: 0,
        shippingFee: 99,
        total: 5597,
        paymentStatus: 'paid',
        paymentMethod: 'razorpay',
        orderStatus: 'shipped',
        estimatedDeliveryDate: daysFromNow(2),
        statusHistory: [
          { status: 'placed', note: 'Order placed by customer' },
          { status: 'confirmed', note: 'Confirmed by operations' },
          { status: 'shipped', note: 'In transit via express courier' },
        ],
      },
      {
        orderNumber: 'SS-DEMO-1003',
        user: carol._id,
        items: [
          {
            product: pLamp._id,
            name: pLamp.name,
            price: pLamp.discountPrice,
            quantity: 1,
            image: pLamp.images[0],
            sku: 'LH-DL-001',
          },
        ],
        shippingAddress: {
          fullName: carol.name,
          line1: '27 Connaught Place Block C',
          city: 'New Delhi',
          state: 'Delhi',
          pincode: '110001',
          country: 'India',
          phone: carol.phone,
        },
        subtotal: 2299,
        discount: 0,
        shippingFee: 99,
        total: 2398,
        paymentStatus: 'pending',
        paymentMethod: 'cod',
        orderStatus: 'confirmed',
        estimatedDeliveryDate: daysFromNow(4),
        statusHistory: [
          { status: 'placed', note: 'COD order placed' },
          { status: 'confirmed', note: 'Address verified' },
        ],
      },
      {
        orderNumber: 'SS-DEMO-1004',
        user: alice._id,
        items: [
          {
            product: pWatch._id,
            name: pWatch.name,
            price: pWatch.discountPrice,
            quantity: 1,
            image: pWatch.images[0],
            sku: 'AT-CS2-001',
          },
          {
            product: pBackpack._id,
            name: pBackpack.name,
            price: pBackpack.discountPrice,
            quantity: 1,
            image: pBackpack.images[0],
            sku: 'US-BP-001',
          },
        ],
        shippingAddress: {
          fullName: alice.name,
          line1: 'Tech Park Tower B, Floor 5',
          city: 'Bengaluru',
          state: 'Karnataka',
          pincode: '560103',
          country: 'India',
          phone: alice.phone,
        },
        subtotal: 6698,
        discount: 0,
        shippingFee: 0,
        total: 6698,
        paymentStatus: 'pending',
        paymentMethod: 'cod',
        orderStatus: 'placed',
        estimatedDeliveryDate: daysFromNow(5),
        statusHistory: [{ status: 'placed', note: 'Awaiting confirmation' }],
      },
    ];
    for (const o of orderDefs) {
      const exists = await Order.findOne({ orderNumber: o.orderNumber });
      if (!exists) {
        await Order.create(o);
      }
    }
    console.log('✅ Sample orders ready.');

    // 15. Reviews & Rating Aggregations
    const reviewDefs = [
      { product: pHeadphones, user: alice, rating: 5, comment: 'Outstanding noise cancellation and super comfortable for long flights.' },
      { product: pHeadphones, user: bob, rating: 4, comment: 'Great soundstage and battery life. Case could be slightly smaller.' },
      { product: pSneakers, user: bob, rating: 5, comment: 'Really lightweight and cushioned. Best everyday running shoes at this price.' },
      { product: pOvershirt, user: carol, rating: 4, comment: 'Thick organic cotton fabric and clean stitching. Runs true to size.' },
      { product: pLamp, user: carol, rating: 5, comment: 'Warm light mode is perfect for late-night reading and looks sleek on my desk.' },
      { product: pSerum, user: alice, rating: 5, comment: 'Absorbs quickly without stickiness. Noticeable brightness within two weeks.' },
    ];
    for (const r of reviewDefs) {
      const exists = await Review.findOne({ product: r.product._id, user: r.user._id });
      if (!exists) {
        await Review.create({
          product: r.product._id,
          user: r.user._id,
          rating: r.rating,
          comment: r.comment,
        });
      }
    }
    for (const p of [pHeadphones, pSneakers, pOvershirt, pLamp, pSerum]) {
      const revs = await Review.find({ product: p._id });
      if (revs.length > 0) {
        const avg = revs.reduce((sum, item) => sum + item.rating, 0) / revs.length;
        p.ratingsAverage = Number(avg.toFixed(1));
        p.ratingsCount = revs.length;
        await p.save();
      }
    }
    console.log('✅ Reviews & product ratings ready.');

    // 16. Inventory Logs
    const existingLog = await InventoryLog.findOne({ reference: 'DEMO-INIT-STOCK' });
    if (!existingLog) {
      const logs = [
        { product: pHeadphones._id, variantSku: 'AT-QW-001-BLK', warehouse: mumbaiWH._id, quantityChange: 25, type: 'purchase', reference: 'DEMO-INIT-STOCK', actor: storeAdmin._id },
        { product: pPhone._id, variantSku: 'AT-AX1-128-BLK', warehouse: mumbaiWH._id, quantityChange: 12, type: 'purchase', reference: 'DEMO-INIT-STOCK', actor: storeAdmin._id },
        { product: pSneakers._id, variantSku: 'US-CR-UK9-BLK', warehouse: delhiWH._id, quantityChange: 20, type: 'purchase', reference: 'DEMO-INIT-STOCK', actor: storeAdmin._id },
        { product: pLamp._id, warehouse: delhiWH._id, quantityChange: 35, type: 'purchase', reference: 'DEMO-INIT-STOCK', actor: storeAdmin._id },
      ];
      await InventoryLog.insertMany(logs);
    }
    console.log('✅ Inventory logs ready.');

    console.log('\n🎉 Demo data seed complete! Test credentials:');
    console.log('------------------------------------------------');
    console.log(`SuperAdmin (Partner Console): ${process.env.SUPERADMIN_EMAIL || 'system@shopsphere.com'} / ${process.env.SUPERADMIN_PASSWORD || 'sysadmin123'}`);
    console.log('Admin      (Partner Console): admin@shopsphere.com / admin123');
    console.log('Employee   (Partner Console): staff@shopsphere.com / staff123');
    console.log('Customer 1 (Storefront)     : alice@example.com / password123');
    console.log('Customer 2 (Storefront)     : bob@example.com / password123');
    console.log('Customer 3 (Storefront)     : carol@example.com / password123');
    console.log('Coupons                     : WELCOME10, FLAT200, FESTIVE20');
    console.log('------------------------------------------------');
  } catch (error) {
    console.error('❌ Demo seed failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDemoData();
