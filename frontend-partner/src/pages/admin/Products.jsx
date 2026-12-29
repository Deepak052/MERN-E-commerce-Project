import { useState, useEffect } from 'react';
import { FiPlus, FiTrash2, FiShoppingBag, FiCheckSquare, FiSquare } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';

const GalleryManager = ({ images, onChange, label = "Image Gallery" }) => {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const invalidFile = files.find(f => !validTypes.includes(f.type));
    if (invalidFile) {
      toast.error('Only JPG, JPEG, PNG, and WebP images are allowed.');
      return;
    }

    const oversizedFile = files.find(f => f.size > 5 * 1024 * 1024);
    if (oversizedFile) {
      toast.error(`File "${oversizedFile.name}" exceeds the 5MB limit.`);
      return;
    }

    setUploading(true);
    const formData = new FormData();
    files.forEach(file => {
      formData.append('images', file);
    });

    try {
      const { data } = await api.post('/products/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (data.success && data.urls) {
        const newImages = data.urls.map((url, idx) => ({
          url,
          isPrimary: images.length === 0 && idx === 0
        }));
        onChange([...images, ...newImages]);
        toast.success(`${files.length} image(s) uploaded successfully`);
      }
    } catch (err) {
      toast.error('Upload failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setUploading(false);
    }
  };

  const handleSetPrimary = (index) => {
    const updated = images.map((img, idx) => ({
      ...img,
      isPrimary: idx === index
    }));
    onChange(updated);
  };

  const handleDelete = (index) => {
    let updated = images.filter((_, idx) => idx !== index);
    if (images[index]?.isPrimary && updated.length > 0) {
      updated[0].isPrimary = true;
    }
    onChange(updated);
  };

  return (
    <div className="space-y-2 border border-slate-800/80 p-4 rounded-xl bg-slate-950">
      <div className="flex justify-between items-center mb-1">
        <label className="block text-slate-400 text-xs font-bold uppercase tracking-wider">{label}</label>
        {uploading && <span className="text-[10px] text-indigo-400 animate-pulse font-mono font-bold">Uploading...</span>}
      </div>

      <div className="flex flex-col gap-3">
        <input 
          type="file" 
          multiple 
          onChange={handleFileChange} 
          disabled={uploading}
          className="w-full bg-slate-900 border border-slate-850 rounded-lg px-3 py-2 text-xs text-white focus:outline-none file:bg-slate-850 file:hover:bg-slate-800 file:text-white file:border-0 file:rounded-md file:px-2.5 file:py-1 file:mr-3 file:text-xs file:font-semibold cursor-pointer" 
        />

        {images.length > 0 && (
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5 pt-2 border-t border-slate-900">
            {images.map((img, idx) => {
              const url = typeof img === 'string' ? img : img.url;
              const isPrimary = typeof img === 'string' ? idx === 0 : img.isPrimary;
              return (
                <div key={idx} className="relative group aspect-square rounded-lg overflow-hidden border border-slate-800 bg-slate-900">
                  <img src={url} alt="thumbnail" className="w-full h-full object-cover" />
                  
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(idx)}
                      className={`p-1.5 rounded-full text-xs font-bold transition-all ${isPrimary ? 'bg-indigo-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white'}`}
                      title={isPrimary ? "Primary Image" : "Make Primary"}
                    >
                      ★
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(idx)}
                      className="p-1.5 rounded-full bg-slate-800 hover:bg-red-650 text-slate-400 hover:text-white text-xs font-bold transition-all"
                      title="Delete Image"
                    >
                      ✕
                    </button>
                  </div>

                  {isPrimary && (
                    <span className="absolute top-1 left-1 bg-indigo-600 text-white text-[8px] font-black uppercase tracking-widest px-1 py-0.5 rounded-sm shadow">
                      Primary
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const Products = () => {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  // Cartesian variants generation inputs
  const [variantColorOpts, setVariantColorOpts] = useState('');
  const [variantSizeOpts, setVariantSizeOpts] = useState('');
  const [generatedVariants, setGeneratedVariants] = useState([]);

  // Form toggles
  const [showProductModal, setShowProductModal] = useState(false);
  const [showEditProdModal, setShowEditProdModal] = useState(false);

  // Inputs: Add Product
  const [newProdName, setNewProdName] = useState('');
  const [newProdSlug, setNewProdSlug] = useState('');
  const [newProdPrice, setNewProdPrice] = useState(0);
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdStock, setNewProdStock] = useState(10);
  const [newProdCategory, setNewProdCategory] = useState('');
  const [newProdBrand, setNewProdBrand] = useState('');
  const [newProdImages, setNewProdImages] = useState([]);
  const [newProdVideoUrl, setNewProdVideoUrl] = useState('');
  const [newProdHighlights, setNewProdHighlights] = useState('');
  const [newProdFeatures, setNewProdFeatures] = useState('');
  const [newProdSpecType, setNewProdSpecType] = useState('none');
  const [newProdSpecs, setNewProdSpecs] = useState([]);

  // Inputs: Edit Product
  const [editProdId, setEditProdId] = useState('');
  const [editProdName, setEditProdName] = useState('');
  const [editProdSlug, setEditProdSlug] = useState('');
  const [editProdPrice, setEditProdPrice] = useState(0);
  const [editProdDesc, setEditProdDesc] = useState('');
  const [editProdStock, setEditProdStock] = useState(10);
  const [editProdCategory, setEditProdCategory] = useState('');
  const [editProdBrand, setEditProdBrand] = useState('');
  const [editProdImages, setEditProdImages] = useState([]);
  const [editProdVideoUrl, setEditProdVideoUrl] = useState('');
  const [editProdHighlights, setEditProdHighlights] = useState('');
  const [editProdFeatures, setEditProdFeatures] = useState('');
  const [editProdSpecType, setEditProdSpecType] = useState('none');
  const [editProdSpecs, setEditProdSpecs] = useState([]);
  const [editProdVariants, setEditProdVariants] = useState([]);

  // Fetch Methods
  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/products');
      const items = data.data || data.products || (Array.isArray(data) ? data : []);
      setProducts(items);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load products');
    }
  };

  const fetchCategories = async () => {
    try {
      const { data } = await api.get('/categories');
      const items = data.data || (Array.isArray(data) ? data : []);
      setCategories(items);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBrands = async () => {
    try {
      const { data } = await api.get('/brands');
      const items = data.data || (Array.isArray(data) ? data : []);
      setBrands(items);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchBrands();
  }, []);

  useEffect(() => {
    const colors = variantColorOpts ? variantColorOpts.split(',').map(s => s.trim()).filter(Boolean) : [];
    const sizes = variantSizeOpts ? variantSizeOpts.split(',').map(s => s.trim()).filter(Boolean) : [];
    
    if (colors.length === 0 && sizes.length === 0) {
      setGeneratedVariants([]);
      return;
    }
    
    const attributeOptions = {};
    if (colors.length > 0) attributeOptions.color = colors;
    if (sizes.length > 0) attributeOptions.size = sizes;
    
    const cartesianProduct = (obj) => {
      return Object.entries(obj).reduce((acc, [key, values]) => {
        return acc.flatMap(d => values.map(v => ({ ...d, [key]: v })));
      }, [{}]);
    };
    
    const combinations = cartesianProduct(attributeOptions);
    const newVariants = combinations.map((combo, idx) => {
      const variantName = Object.entries(combo).map(([k, v]) => `${v}`).join(' / ');
      const existing = generatedVariants.find(v => 
        Object.entries(combo).every(([k, val]) => v.attributes[k] === val)
      );
      return {
        sku: existing?.sku || `${newProdSlug || 'PROD'}-${idx + 1}`,
        price: existing?.price !== undefined ? existing.price : (Number(newProdPrice) || 0),
        stock: existing?.stock !== undefined ? existing.stock : 10,
        attributes: combo,
        name: variantName,
        images: existing?.images || [],
        isActive: true
      };
    });
    
    setGeneratedVariants(newVariants);
  }, [variantColorOpts, variantSizeOpts, newProdPrice, newProdSlug]);

  const handleSpecTypeChange = (type, setterSpecs, setterType) => {
    setterType(type);
    if (type === 'smartphone') {
      setterSpecs([
        { key: 'RAM', value: '' },
        { key: 'Storage', value: '' },
        { key: 'Processor', value: '' },
        { key: 'Battery', value: '' },
        { key: 'Screen Size', value: '' },
        { key: 'Operating System', value: '' },
        { key: 'Primary Camera', value: '' }
      ]);
    } else if (type === 'clothing') {
      setterSpecs([
        { key: 'Material', value: '' },
        { key: 'Fit', value: '' },
        { key: 'Style', value: '' },
        { key: 'Wash Care', value: '' },
        { key: 'Country of Origin', value: '' }
      ]);
    } else if (type === 'custom') {
      setterSpecs([
        { key: '', value: '' }
      ]);
    } else {
      setterSpecs([]);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const attributeOptions = {};
      if (variantColorOpts) {
        attributeOptions.color = variantColorOpts.split(',').map(s => s.trim());
      }
      if (variantSizeOpts) {
        attributeOptions.size = variantSizeOpts.split(',').map(s => s.trim());
      }

      const specsPayload = {};
      newProdSpecs.forEach(spec => {
        if (spec.key.trim()) {
          specsPayload[spec.key.trim()] = spec.value.trim();
        }
      });

      const formData = new FormData();
      formData.append('name', newProdName);
      formData.append('slug', newProdSlug);
      formData.append('price', Number(newProdPrice));
      formData.append('description', newProdDesc);
      formData.append('stock', Number(newProdStock));
      formData.append('category', newProdCategory);
      if (newProdBrand) {
        formData.append('brand', newProdBrand);
      }

      if (generatedVariants.length > 0) {
        const missingImageVariant = generatedVariants.find(v => !v.images || v.images.length === 0);
        if (missingImageVariant) {
          toast.error(`Variant "${missingImageVariant.name}" requires at least one image.`);
          setLoading(false);
          return;
        }
      } else {
        if (newProdImages.length === 0) {
          toast.error('Product requires at least one image.');
          setLoading(false);
          return;
        }
      }

      formData.append('images', JSON.stringify(newProdImages));

      if (newProdVideoUrl) {
        formData.append('media', JSON.stringify([{ url: newProdVideoUrl.trim(), type: 'video', alt: 'Product Video' }]));
      }

      const highlights = newProdHighlights.split(',').map(s => s.trim()).filter(Boolean);
      formData.append('highlights', JSON.stringify(highlights));

      const features = newProdFeatures.split(',').map(s => s.trim()).filter(Boolean);
      formData.append('features', JSON.stringify(features));

      if (Object.keys(attributeOptions).length > 0) {
        formData.append('attributeOptions', JSON.stringify(attributeOptions));
      }
      if (Object.keys(specsPayload).length > 0) {
        formData.append('specifications', JSON.stringify(specsPayload));
      }
      if (generatedVariants.length > 0) {
        formData.append('variants', JSON.stringify(generatedVariants));
      }

      await api.post('/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Product successfully added.');
      setShowProductModal(false);
      setNewProdName('');
      setNewProdSlug('');
      setNewProdPrice(0);
      setNewProdDesc('');
      setNewProdStock(10);
      setNewProdCategory('');
      setNewProdBrand('');
      setNewProdImages([]);
      setNewProdVideoUrl('');
      setNewProdHighlights('');
      setNewProdFeatures('');
      setVariantColorOpts('');
      setVariantSizeOpts('');
      setGeneratedVariants([]);
      setNewProdSpecType('none');
      setNewProdSpecs([]);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  const handleEditProductClick = (prod) => {
    setEditProdId(prod._id);
    setEditProdName(prod.name);
    setEditProdSlug(prod.slug || '');
    setEditProdPrice(prod.price);
    setEditProdDesc(prod.description || '');
    setEditProdStock(prod.stock || prod.countInStock || 10);
    setEditProdCategory(prod.category?._id || prod.category || '');
    setEditProdBrand(prod.brand?._id || prod.brand || '');
    setEditProdImages(prod.images || []);
    setEditProdVideoUrl(prod.media && prod.media[0] ? prod.media[0].url : '');
    setEditProdHighlights(prod.highlights ? prod.highlights.join(', ') : '');
    setEditProdFeatures(prod.features ? prod.features.join(', ') : '');
    setEditProdVariants(prod.variants ? JSON.parse(JSON.stringify(prod.variants)) : []);

    if (prod.specifications) {
      const specList = Object.entries(prod.specifications).map(([key, value]) => ({ key, value }));
      setEditProdSpecs(specList);
      const keys = specList.map(s => s.key.toLowerCase());
      if (keys.includes('ram') || keys.includes('storage') || keys.includes('battery')) {
        setEditProdSpecType('smartphone');
      } else if (keys.includes('material') || keys.includes('fit')) {
        setEditProdSpecType('clothing');
      } else if (specList.length > 0) {
        setEditProdSpecType('custom');
      } else {
        setEditProdSpecType('none');
      }
    } else {
      setEditProdSpecs([]);
      setEditProdSpecType('none');
    }

    setShowEditProdModal(true);
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      const specsPayload = {};
      editProdSpecs.forEach(spec => {
        if (spec.key.trim()) {
          specsPayload[spec.key.trim()] = spec.value.trim();
        }
      });

      const formData = new FormData();
      formData.append('name', editProdName);
      formData.append('slug', editProdSlug);
      formData.append('price', Number(editProdPrice));
      formData.append('description', editProdDesc);
      formData.append('stock', Number(editProdStock));
      formData.append('category', editProdCategory);
      if (editProdBrand) {
        formData.append('brand', editProdBrand);
      }

      if (editProdVariants.length > 0) {
        const missingImageVariant = editProdVariants.find(v => !v.images || v.images.length === 0);
        if (missingImageVariant) {
          toast.error(`Variant "${missingImageVariant.name}" requires at least one image.`);
          setLoading(false);
          return;
        }
      } else {
        if (editProdImages.length === 0) {
          toast.error('Product requires at least one image.');
          setLoading(false);
          return;
        }
      }

      formData.append('images', JSON.stringify(editProdImages));

      if (editProdVariants.length > 0) {
        formData.append('variants', JSON.stringify(editProdVariants));
      }

      if (editProdVideoUrl) {
        formData.append('media', JSON.stringify([{ url: editProdVideoUrl.trim(), type: 'video', alt: 'Product Video' }]));
      }

      const highlights = editProdHighlights.split(',').map(s => s.trim()).filter(Boolean);
      formData.append('highlights', JSON.stringify(highlights));

      const features = editProdFeatures.split(',').map(s => s.trim()).filter(Boolean);
      formData.append('features', JSON.stringify(features));

      if (Object.keys(specsPayload).length > 0) {
        formData.append('specifications', JSON.stringify(specsPayload));
      }

      await api.put(`/products/${editProdId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Product successfully updated.');
      setShowEditProdModal(false);
      setEditProdImageFiles([]);
      setEditProdVariants([]);
      setEditProdSpecType('none');
      setEditProdSpecs([]);
      setEditProdSlug('');
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update product');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      setLoading(true);
      await api.delete(`/products/${id}`);
      toast.success('Product successfully deleted.');
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-extrabold text-white">Products Catalog</h1>
        <button
          onClick={() => setShowProductModal(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl font-bold transition-all"
        >
          <FiPlus /> Add Product
        </button>
      </div>
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900/50 border-b border-slate-800 text-slate-400 font-semibold text-xs uppercase tracking-wider">
              <th className="p-5">Thumbnail</th>
              <th className="p-5">Details</th>
              <th className="p-5">Price</th>
              <th className="p-5">Stock</th>
              <th className="p-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 text-sm">
            {products.map((p) => (
              <tr key={p._id} className="hover:bg-slate-800/20">
                <td className="p-5">
                  {p.images && p.images[0] ? (
                    <img src={p.images[0]} alt={p.name} className="h-10 w-10 object-cover rounded-lg border border-slate-800" />
                  ) : (
                    <span className="text-slate-600 text-xs italic">No image</span>
                  )}
                </td>
                <td className="p-5 font-bold text-white">{p.name}</td>
                <td className="p-5 font-semibold text-indigo-400">₹{p.price}</td>
                <td className="p-5">{p.countInStock || p.stock}</td>
                <td className="p-5 text-right space-x-3">
                  <button
                    onClick={() => handleEditProductClick(p)}
                    className="text-indigo-400 hover:text-indigo-200 font-bold transition-all text-xs border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 rounded-lg"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteProduct(p._id)}
                    className="text-red-400 hover:text-red-200 font-bold transition-all text-xs border border-red-500/20 bg-red-500/10 px-3 py-1 rounded-lg"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
            <h2 className="text-xl font-bold text-white mb-5">Add New Product</h2>
            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div>
                <label className="block text-slate-400 text-xs font-bold mb-1 uppercase tracking-wider">Product Title</label>
                <input
                  type="text"
                  placeholder="Product Title"
                  value={newProdName}
                  onChange={(e) => {
                    setNewProdName(e.target.value);
                    setNewProdSlug(e.target.value.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-'));
                  }}
                  className="w-full bg-slate-950 border border-slate-750 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500"
                  required
                />
              </div>
              <div>
                <label className="block text-slate-400 text-xs font-bold mb-1 uppercase tracking-wider">Slug</label>
                <input
                  type="text"
                  placeholder="product-slug"
                  value={newProdSlug}
                  onChange={(e) => setNewProdSlug(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-750 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500"
                  required
                />
              </div>
              <div>
                <label className="block text-slate-400 text-xs font-bold mb-1 uppercase tracking-wider">Price (₹)</label>
                <input type="number" placeholder="Price" value={newProdPrice} onChange={(e) => setNewProdPrice(e.target.value)} className="w-full bg-slate-950 border border-slate-750 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500" required />
              </div>
              <div>
                <label className="block text-slate-400 text-xs font-bold mb-1 uppercase tracking-wider">Description</label>
                <textarea placeholder="Description" value={newProdDesc} onChange={(e) => setNewProdDesc(e.target.value)} className="w-full bg-slate-950 border border-slate-755 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500 min-h-[80px]" />
              </div>
              <div>
                <label className="block text-slate-400 text-xs font-bold mb-1 uppercase tracking-wider">Stock Count</label>
                <input type="number" placeholder="Stock" value={newProdStock} onChange={(e) => setNewProdStock(e.target.value)} className="w-full bg-slate-950 border border-slate-750 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500" />
              </div>
              
              <div>
                <label className="block text-slate-400 text-xs font-bold mb-1 uppercase tracking-wider">Category</label>
                <select value={newProdCategory} onChange={(e) => setNewProdCategory(e.target.value)} className="w-full bg-slate-950 border border-slate-750 rounded-xl px-4 py-3 text-sm focus:outline-none text-white font-semibold focus:ring-1 focus:ring-indigo-500" required>
                  <option value="">Select Category</option>
                  {categories.map((cat) => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 text-xs font-bold mb-1 uppercase tracking-wider">Brand</label>
                <select value={newProdBrand} onChange={(e) => setNewProdBrand(e.target.value)} className="w-full bg-slate-950 border border-slate-750 rounded-xl px-4 py-3 text-sm focus:outline-none text-white font-semibold focus:ring-1 focus:ring-indigo-500">
                  <option value="">Select Brand (Optional)</option>
                  {brands.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
                </select>
              </div>

              {/* Media Settings */}
              <div className="border border-slate-800 p-4 rounded-xl mt-4 bg-slate-950 space-y-4">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Product Media Settings</h3>
                
                {generatedVariants.length === 0 ? (
                  <GalleryManager
                    images={newProdImages}
                    onChange={setNewProdImages}
                    label="Product Images"
                  />
                ) : (
                  <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-850 text-[11px] text-slate-400">
                    💡 Product has variants enabled. Images must be managed individually for each variant combination below.
                  </div>
                )}

                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-1">Product Video Link (YouTube Embed / Direct)</label>
                  <input type="text" placeholder="https://www.youtube.com/embed/..." value={newProdVideoUrl} onChange={(e) => setNewProdVideoUrl(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none" />
                </div>
              </div>

              {/* Highlights & Features */}
              <div className="border border-slate-800 p-4 rounded-xl mt-4 bg-slate-950 space-y-3">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Marketing Assets</h3>
                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-1">Highlights (comma-separated)</label>
                  <input type="text" placeholder="Amoled Screen, 5G Speed, 5000mAh Battery" value={newProdHighlights} onChange={(e) => setNewProdHighlights(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-1">Key Features (comma-separated)</label>
                  <input type="text" placeholder="Dolby Audio, Dual SIM, Gorillaglass Protection" value={newProdFeatures} onChange={(e) => setNewProdFeatures(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none" />
                </div>
              </div>

              {/* Product Specifications Section */}
              <div className="border border-slate-800 p-4 rounded-xl mt-4 bg-slate-950 space-y-3">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Product Specifications (Optional)</h3>
                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-1">Specification Template</label>
                  <select
                    value={newProdSpecType}
                    onChange={(e) => handleSpecTypeChange(e.target.value, setNewProdSpecs, setNewProdSpecType)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none"
                  >
                    <option value="none">No Specifications</option>
                    <option value="smartphone">Smartphone Template</option>
                    <option value="clothing">Clothing Template</option>
                    <option value="custom">Custom / Others Template</option>
                  </select>
                </div>

                {newProdSpecType !== 'none' && (
                  <div className="space-y-2 pt-2">
                    {newProdSpecs.map((spec, index) => (
                      <div key={index} className="flex gap-2 items-center">
                        <input
                          type="text"
                          placeholder="Specification Key (e.g. RAM)"
                          value={spec.key}
                          onChange={(e) => {
                            const updated = [...newProdSpecs];
                            updated[index].key = e.target.value;
                            setNewProdSpecs(updated);
                          }}
                          className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none"
                        />
                        <input
                          type="text"
                          placeholder="Value (e.g. 8GB)"
                          value={spec.value}
                          onChange={(e) => {
                            const updated = [...newProdSpecs];
                            updated[index].value = e.target.value;
                            setNewProdSpecs(updated);
                          }}
                          className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setNewProdSpecs(newProdSpecs.filter((_, idx) => idx !== index))}
                          className="bg-red-500/10 border border-red-500/20 text-red-400 hover:text-white hover:bg-red-500 px-2 py-2 rounded-lg text-[10px] font-bold"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => setNewProdSpecs([...newProdSpecs, { key: '', value: '' }])}
                      className="w-full bg-slate-800 hover:bg-slate-700 text-indigo-400 py-1.5 rounded-lg text-xs font-bold mt-2"
                    >
                      + Add Dynamic Spec Row
                    </button>
                  </div>
                )}
              </div>

              {/* Configure Variants Section */}
              <div className="border border-slate-800 p-4 rounded-xl mt-4 bg-slate-950 space-y-3">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Configure Variants (Optional)</h3>
                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-1">Color Options (comma-separated)</label>
                  <input type="text" placeholder="e.g. Red, Blue, Black" value={variantColorOpts} onChange={(e) => setVariantColorOpts(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-1">Size Options (comma-separated)</label>
                  <input type="text" placeholder="e.g. S, M, L" value={variantSizeOpts} onChange={(e) => setVariantSizeOpts(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none" />
                </div>
                
                {generatedVariants.length > 0 && (
                  <div className="space-y-2 mt-2 pt-2 border-t border-slate-800">
                    <label className="block text-slate-400 text-xs font-bold mb-1 uppercase tracking-wider">Variant Specific Pricing & Stock</label>
                    <div className="max-h-96 overflow-y-auto space-y-3.5 pr-1">
                      {generatedVariants.map((v, index) => (
                        <div key={index} className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 space-y-3.5">
                          <div className="flex justify-between items-center">
                            <span className="text-[11px] font-black text-indigo-400 uppercase tracking-wide">{v.name || 'Variant'}</span>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-2.5">
                            <div>
                              <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">SKU</label>
                              <input 
                                type="text" 
                                placeholder="SKU" 
                                value={v.sku} 
                                onChange={(e) => {
                                  const copy = [...generatedVariants];
                                  copy[index].sku = e.target.value;
                                  setGeneratedVariants(copy);
                                }}
                                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white placeholder-slate-700 focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">Price (₹)</label>
                              <input 
                                type="number" 
                                placeholder="Price" 
                                value={v.price} 
                                onChange={(e) => {
                                  const copy = [...generatedVariants];
                                  copy[index].price = Number(e.target.value);
                                  setGeneratedVariants(copy);
                                }}
                                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">Stock</label>
                              <input 
                                type="number" 
                                placeholder="Stock" 
                                value={v.stock} 
                                onChange={(e) => {
                                  const copy = [...generatedVariants];
                                  copy[index].stock = Number(e.target.value);
                                  setGeneratedVariants(copy);
                                }}
                                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none"
                              />
                            </div>
                          </div>

                          <GalleryManager
                            images={v.images || []}
                            onChange={(updatedImages) => {
                              const copy = [...generatedVariants];
                              copy[index].images = updatedImages;
                              setGeneratedVariants(copy);
                            }}
                            label="Variant Images"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <p className="text-slate-500 text-[10px] italic">Entering options will automatically generate all valid variant permutations. You can set individual price and stock parameters above.</p>
              </div>

              <div className="flex gap-4 pt-3">
                <button type="button" onClick={() => setShowProductModal(false)} className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 rounded-xl font-bold">Cancel</button>
                <button type="submit" disabled={loading} className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-bold">{loading ? 'Adding...' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {showEditProdModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
            <h2 className="text-xl font-bold text-white mb-5">Edit Product</h2>
            <form onSubmit={handleUpdateProduct} className="space-y-4">
              <div>
                <label className="block text-slate-400 text-xs font-bold mb-1 uppercase tracking-wider">Product Title</label>
                <input
                  type="text"
                  placeholder="Product Title"
                  value={editProdName}
                  onChange={(e) => {
                    setEditProdName(e.target.value);
                    setEditProdSlug(e.target.value.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-'));
                  }}
                  className="w-full bg-slate-950 border border-slate-750 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500"
                  required
                />
              </div>
              <div>
                <label className="block text-slate-400 text-xs font-bold mb-1 uppercase tracking-wider">Slug</label>
                <input
                  type="text"
                  placeholder="product-slug"
                  value={editProdSlug}
                  onChange={(e) => setEditProdSlug(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-750 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500"
                  required
                />
              </div>
              <div>
                <label className="block text-slate-400 text-xs font-bold mb-1 uppercase tracking-wider">Price (₹)</label>
                <input type="number" placeholder="Price" value={editProdPrice} onChange={(e) => setEditProdPrice(e.target.value)} className="w-full bg-slate-950 border border-slate-750 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500" required />
              </div>
              <div>
                <label className="block text-slate-400 text-xs font-bold mb-1 uppercase tracking-wider">Description</label>
                <textarea placeholder="Description" value={editProdDesc} onChange={(e) => setEditProdDesc(e.target.value)} className="w-full bg-slate-950 border border-slate-755 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500 min-h-[80px]" />
              </div>
              <div>
                <label className="block text-slate-400 text-xs font-bold mb-1 uppercase tracking-wider">Stock Count</label>
                <input type="number" placeholder="Stock" value={editProdStock} onChange={(e) => setEditProdStock(e.target.value)} className="w-full bg-slate-950 border border-slate-750 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-slate-400 text-xs font-bold mb-1 uppercase tracking-wider">Category</label>
                <select value={editProdCategory} onChange={(e) => setEditProdCategory(e.target.value)} className="w-full bg-slate-950 border border-slate-750 rounded-xl px-4 py-3 text-sm focus:outline-none text-white font-semibold focus:ring-1 focus:ring-indigo-500" required>
                  <option value="">Select Category</option>
                  {categories.map((cat) => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 text-xs font-bold mb-1 uppercase tracking-wider">Brand</label>
                <select value={editProdBrand} onChange={(e) => setEditProdBrand(e.target.value)} className="w-full bg-slate-950 border border-slate-750 rounded-xl px-4 py-3 text-sm focus:outline-none text-white font-semibold focus:ring-1 focus:ring-indigo-500">
                  <option value="">Select Brand (Optional)</option>
                  {brands.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
                </select>
              </div>

              {/* Media Settings */}
              <div className="border border-slate-800 p-4 rounded-xl mt-4 bg-slate-950 space-y-4">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Product Media Settings</h3>
                
                {editProdVariants.length === 0 ? (
                  <GalleryManager
                    images={editProdImages}
                    onChange={setEditProdImages}
                    label="Product Images"
                  />
                ) : (
                  <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-850 text-[11px] text-slate-400">
                    💡 Product has variants enabled. Images must be managed individually for each variant combination below.
                  </div>
                )}

                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-1">Product Video Link (YouTube Embed / Direct)</label>
                  <input type="text" placeholder="https://www.youtube.com/embed/..." value={editProdVideoUrl} onChange={(e) => setEditProdVideoUrl(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none" />
                </div>
              </div>

              {/* Highlights & Features */}
              <div className="border border-slate-800 p-4 rounded-xl mt-4 bg-slate-950 space-y-3">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Marketing Assets</h3>
                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-1">Highlights (comma-separated)</label>
                  <input type="text" placeholder="Amoled Screen, 5G Speed" value={editProdHighlights} onChange={(e) => setEditProdHighlights(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-1">Key Features (comma-separated)</label>
                  <input type="text" placeholder="Dolby Audio, Dual SIM" value={editProdFeatures} onChange={(e) => setEditProdFeatures(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none" />
                </div>
              </div>

              {/* Product Specifications Section */}
              <div className="border border-slate-800 p-4 rounded-xl mt-4 bg-slate-950 space-y-3">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Product Specifications (Optional)</h3>
                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-1">Specification Template</label>
                  <select
                    value={editProdSpecType}
                    onChange={(e) => handleSpecTypeChange(e.target.value, setEditProdSpecs, setEditProdSpecType)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none"
                  >
                    <option value="none">No Specifications</option>
                    <option value="smartphone">Smartphone Template</option>
                    <option value="clothing">Clothing Template</option>
                    <option value="custom">Custom / Others Template</option>
                  </select>
                </div>

                {editProdSpecType !== 'none' && (
                  <div className="space-y-2 pt-2">
                    {editProdSpecs.map((spec, index) => (
                      <div key={index} className="flex gap-2 items-center">
                        <input
                          type="text"
                          placeholder="Specification Key (e.g. RAM)"
                          value={spec.key}
                          onChange={(e) => {
                            const updated = [...editProdSpecs];
                            updated[index].key = e.target.value;
                            setEditProdSpecs(updated);
                          }}
                          className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none"
                        />
                        <input
                          type="text"
                          placeholder="Value (e.g. 8GB)"
                          value={spec.value}
                          onChange={(e) => {
                            const updated = [...editProdSpecs];
                            updated[index].value = e.target.value;
                            setEditProdSpecs(updated);
                          }}
                          className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setEditProdSpecs(editProdSpecs.filter((_, idx) => idx !== index))}
                          className="bg-red-500/10 border border-red-500/20 text-red-400 hover:text-white hover:bg-red-500 px-2 py-2 rounded-lg text-[10px] font-bold"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => setEditProdSpecs([...editProdSpecs, { key: '', value: '' }])}
                      className="w-full bg-slate-800 hover:bg-slate-700 text-indigo-400 py-1.5 rounded-lg text-xs font-bold mt-2"
                    >
                      + Add Dynamic Spec Row
                    </button>
                  </div>
                )}
              </div>

              {editProdVariants.length > 0 && (
                <div className="border border-slate-800 p-4 rounded-xl mt-4 bg-slate-950 space-y-3">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Configure Variant Prices & Stock</h3>
                  <div className="max-h-96 overflow-y-auto space-y-3.5 pr-1">
                    {editProdVariants.map((v, index) => {
                      const variantName = v.attributes ? Object.entries(v.attributes).map(([k, val]) => `${val}`).join(' / ') : v.sku;
                      return (
                        <div key={index} className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 space-y-3.5">
                          <div className="flex justify-between items-center">
                            <span className="text-[11px] font-black text-indigo-400 uppercase tracking-wide">{variantName}</span>
                          </div>

                          <div className="grid grid-cols-3 gap-2.5">
                            <div>
                              <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">SKU</label>
                              <input 
                                type="text" 
                                placeholder="SKU" 
                                value={v.sku} 
                                onChange={(e) => {
                                  const copy = [...editProdVariants];
                                  copy[index].sku = e.target.value;
                                  setEditProdVariants(copy);
                                }}
                                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white placeholder-slate-700 focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">Price (₹)</label>
                              <input 
                                type="number" 
                                placeholder="Price" 
                                value={v.price} 
                                onChange={(e) => {
                                  const copy = [...editProdVariants];
                                  copy[index].price = Number(e.target.value);
                                  setEditProdVariants(copy);
                                }}
                                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">Stock</label>
                              <input 
                                type="number" 
                                placeholder="Stock" 
                                value={v.stock} 
                                onChange={(e) => {
                                  const copy = [...editProdVariants];
                                  copy[index].stock = Number(e.target.value);
                                  setEditProdVariants(copy);
                                }}
                                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none"
                              />
                            </div>
                          </div>

                          <GalleryManager
                            images={v.images || []}
                            onChange={(updatedImages) => {
                              const copy = [...editProdVariants];
                              copy[index].images = updatedImages;
                              setEditProdVariants(copy);
                            }}
                            label="Variant Images"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex gap-4 pt-3">
                <button type="button" onClick={() => setShowEditProdModal(false)} className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 rounded-xl font-bold">Cancel</button>
                <button type="submit" disabled={loading} className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-bold">{loading ? 'Updating...' : 'Update'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
