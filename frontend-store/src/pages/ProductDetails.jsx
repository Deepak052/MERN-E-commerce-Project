import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiShoppingCart, FiArrowLeft, FiStar, FiCheck, FiX, FiMessageSquare, FiHeart } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { fetchProductById, clearProduct } from '../redux/productSlice';
import { addToCart } from '../redux/cartSlice';
import { toggleWishlist, fetchWishlist } from '../redux/wishlistSlice';
import Loader from '../components/Loader';
import api from '../services/api';
import { Helmet } from 'react-helmet-async';

const ProductDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  
  // Selected variant state
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [reviewsList, setReviewsList] = useState([]);

  const { product, loading, error } = useSelector((state) => state.products);
  const { user } = useSelector((state) => state.auth);
  const { items: wishlistItems } = useSelector((state) => state.wishlist);

  const fetchReviews = async () => {
    try {
      const { data } = await api.get(`/products/${id}/reviews`);
      setReviewsList(data.data || data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    dispatch(fetchProductById(id));
    fetchReviews();
    if (user) {
      dispatch(fetchWishlist());
    }
    return () => {
      dispatch(clearProduct());
    };
  }, [dispatch, id, user]);

  const isInWishlist = wishlistItems.some((item) => (item._id || item) === product?._id);

  const handleToggleWishlist = () => {
    if (!user) {
      toast.error('Please login to manage your wishlist');
      return;
    }
    dispatch(toggleWishlist(product._id));
  };

  useEffect(() => {
    if (product && product.variants && product.variants.length > 0) {
      setSelectedVariant(product.variants[0]);
    }
  }, [product]);

  const getBreadcrumbs = () => {
    if (!product || !product.category) return [];
    const crumbs = [];
    let current = product.category;
    while (current) {
      crumbs.unshift({ name: current.name, slug: current.slug });
      current = current.parentCategory;
    }
    return crumbs;
  };

  const handleAddToCart = () => {
    const availableStock = selectedVariant ? selectedVariant.stock : product.stock;
    if (availableStock === 0) return;

    const displayPrice = selectedVariant ? (selectedVariant.salePrice || selectedVariant.price) : (product.discountPrice || product.price);
    
    const activeImages = (selectedVariant && selectedVariant.images && selectedVariant.images.length > 0)
      ? selectedVariant.images
      : (product.images || []);
    const primaryImg = activeImages.find(img => typeof img === 'object' && img.isPrimary) || activeImages[0];
    const activeImageSrc = primaryImg
      ? (typeof primaryImg === 'string' ? primaryImg : primaryImg.url)
      : (product.media && product.media[0] ? product.media[0].url : '');

    dispatch(
      addToCart({
        productId: product._id,
        name: product.name,
        image: activeImageSrc,
        price: displayPrice,
        stock: availableStock,
        quantity: qty,
        sku: selectedVariant ? selectedVariant.sku : product.sku,
      })
    );
    toast.success('Added to cart');
    navigate('/cart');
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to write a review');
      return;
    }
    try {
      setReviewLoading(true);
      await api.post(`/products/${id}/reviews`, { rating, comment });
      toast.success('Review submitted successfully');
      setRating(5);
      setComment('');
      fetchReviews();
      dispatch(fetchProductById(id)); // Refresh product rating statistics
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading || !product) return <Loader fullPage />;
  
  if (error) return (
    <div className="text-center py-20 bg-white">
      <div className="bg-red-50 text-red-600 p-6 rounded-2xl max-w-lg mx-auto border border-red-100">
        <h2 className="text-xl font-bold mb-2">Error loading product</h2>
        <p>{error}</p>
        <Link to="/" className="text-white bg-black px-6 py-2 rounded-xl mt-6 inline-block hover:bg-gray-800">Back to Products</Link>
      </div>
    </div>
  );

  const getEmbedUrl = (url) => {
    if (!url) return '';
    let videoId = '';
    if (url.includes('youtube.com/shorts/')) {
      videoId = url.split('youtube.com/shorts/')[1]?.split('?')[0];
    } else if (url.includes('youtube.com/watch')) {
      try {
        const urlParams = new URLSearchParams(new URL(url).search);
        videoId = urlParams.get('v');
      } catch (e) {}
    } else if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1]?.split('?')[0];
    }
    return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
  };

  const activeImages = (selectedVariant && selectedVariant.images && selectedVariant.images.length > 0)
    ? selectedVariant.images
    : (product.images || []);

  const sortedImages = [...activeImages].sort((a, b) => {
    const aPrimary = typeof a === 'string' ? false : !!a.isPrimary;
    const bPrimary = typeof b === 'string' ? false : !!b.isPrimary;
    return bPrimary - aPrimary;
  });

  const combinedMedia = [
    ...(product.media || []).map((m) => ({ url: m.url, type: m.type || 'image', alt: m.alt || 'Product Video' })),
    ...sortedImages.map((img) => ({ url: typeof img === 'string' ? img : img.url, type: 'image', alt: 'Product Image' })),
  ];

  const displayPrice = selectedVariant ? (selectedVariant.salePrice || selectedVariant.price) : (product.discountPrice || product.price);
  const oldPrice = selectedVariant ? (selectedVariant.salePrice ? selectedVariant.price : null) : (product.discountPrice ? product.price : null);
  const displayStock = selectedVariant ? selectedVariant.stock : product.stock;
  const displaySku = selectedVariant ? selectedVariant.sku : product.sku;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter bg-white text-gray-900">
      <Helmet>
        <title>{`${product.name} | ShopSphere`}</title>
        <meta name="description" content={product.description?.substring(0, 150)} />
      </Helmet>

      {/* Breadcrumb Trail */}
      <nav className="flex items-center gap-2 text-sm text-gray-400 mb-8 overflow-x-auto whitespace-nowrap pb-2">
        <Link to="/" className="hover:text-black transition-colors font-medium">Home</Link>
        {getBreadcrumbs().map((crumb, idx) => (
          <span key={idx} className="flex items-center gap-2 shrink-0">
            <span>/</span>
            <Link to={`/search?category=${crumb.slug}`} className="hover:text-black transition-colors font-medium">
              {crumb.name}
            </Link>
          </span>
        ))}
        <span className="flex items-center gap-2 shrink-0">
          <span>/</span>
          <span className="text-gray-900 font-bold truncate max-w-[200px]">{product.name}</span>
        </span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Product Media Area */}
        <div>
          <div className="aspect-square rounded-3xl overflow-hidden bg-gray-50 border border-gray-100 w-full relative flex items-center justify-center">
            {combinedMedia[activeImage]?.type === 'video' ? (
              combinedMedia[activeImage].url.includes('youtube.com') || combinedMedia[activeImage].url.includes('youtu.be') ? (
                <iframe
                  src={getEmbedUrl(combinedMedia[activeImage].url)}
                  title="Product Video"
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              ) : (
                <video
                  src={combinedMedia[activeImage].url}
                  controls
                  className="w-full h-full object-cover"
                />
              )
            ) : (
              <img
                src={combinedMedia[activeImage]?.url || 'https://via.placeholder.com/600'}
                alt={product.name}
                className="w-full h-full object-cover transition-all"
              />
            )}
          </div>
          
          {/* Thumbnails */}
          {combinedMedia.length > 1 && (
            <div className="flex gap-4 mt-6 overflow-x-auto pb-2">
              {combinedMedia.map((media, index) => {
                let videoId = '';
                if (media.type === 'video') {
                  if (media.url.includes('youtube.com/shorts/')) {
                    videoId = media.url.split('youtube.com/shorts/')[1]?.split('?')[0];
                  } else if (media.url.includes('youtube.com/watch')) {
                    try {
                      videoId = new URLSearchParams(new URL(media.url).search).get('v');
                    } catch (e) {}
                  } else if (media.url.includes('youtu.be/')) {
                    videoId = media.url.split('youtu.be/')[1]?.split('?')[0];
                  }
                }

                return (
                  <button
                    key={index}
                    onClick={() => setActiveImage(index)}
                    className={`shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all relative ${
                      activeImage === index ? 'border-indigo-600 font-bold' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    {media.type === 'video' ? (
                      <div className="w-full h-full bg-slate-900 flex items-center justify-center text-white text-xs font-bold relative">
                        {videoId ? (
                          <img 
                            src={`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`} 
                            alt="Video Thumbnail" 
                            className="w-full h-full object-cover opacity-50"
                          />
                        ) : (
                          <div className="absolute inset-0 bg-slate-800 flex items-center justify-center">Video</div>
                        )}
                        <span className="absolute bg-black/70 px-1.5 py-0.5 rounded text-[10px] text-white font-mono">VIDEO</span>
                      </div>
                    ) : (
                      <img src={media.url} alt="Thumbnail" className="w-full h-full object-cover" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Product Info Area */}
        <div className="flex flex-col space-y-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">{product.name}</h1>
            {product.brand && (
              <span className="text-indigo-600 font-bold text-xs uppercase tracking-widest block mt-2">
                Brand: {product.brand.name || 'ShopSphere'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center bg-gray-50 rounded-full px-3.5 py-1 border border-gray-200">
              <FiStar className="h-4 w-4 mr-1 text-yellow-500 fill-yellow-500" />
              <span className="font-bold text-gray-800">{product.ratingsAverage?.toFixed(1) || '5.0'}</span>
              <span className="text-gray-400 text-xs ml-1">({product.ratingsCount || 0} reviews)</span>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${displayStock > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
              {displayStock > 0 ? `In Stock (${displayStock})` : 'Out of Stock'}
            </span>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-black text-black">₹{displayPrice}</span>
            {oldPrice && (
              <span className="text-lg text-gray-400 line-through">₹{oldPrice}</span>
            )}
          </div>

          {/* Variants Selectors */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-3 border-t border-gray-100 pt-6">
              <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider">Select Variant</h3>
              <div className="flex flex-wrap gap-3">
                {product.variants.map((v) => {
                  const attributeLabel = v.attributes ? Object.entries(v.attributes).map(([k, val]) => `${k}: ${val}`).join(' / ') : v.sku;
                  return (
                    <button
                      key={v._id}
                      onClick={() => {
                        setSelectedVariant(v);
                        setActiveImage(0);
                      }}
                      className={`border px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                        selectedVariant?.sku === v.sku ? 'bg-black text-white border-black' : 'border-gray-200 text-gray-600 hover:border-gray-400'
                      }`}
                    >
                      {attributeLabel} (₹{v.salePrice || v.price})
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="border-t border-gray-100 pt-6">
            <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">Description</h3>
            <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{product.description}</p>
          </div>

          {product.highlights && product.highlights.length > 0 && (
            <div className="border-t border-gray-100 pt-6">
              <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-3">Product Highlights</h3>
              <ul className="list-disc pl-5 text-sm text-gray-600 space-y-1.5">
                {product.highlights.map((h, i) => <li key={i}>{h}</li>)}
              </ul>
            </div>
          )}

          {product.features && product.features.length > 0 && (
            <div className="border-t border-gray-100 pt-6">
              <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-3">Key Features</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-600">
                {product.features.map((f, i) => (
                  <div key={i} className="flex items-center gap-2 bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-100 font-semibold">
                    <span className="h-1.5 w-1.5 bg-indigo-600 rounded-full shrink-0"></span>
                    {f}
                  </div>
                ))}
              </div>
            </div>
          )}

          {product.specifications && Object.keys(product.specifications).length > 0 && (
            <div className="border-t border-gray-100 pt-6">
              <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-3">Specifications</h3>
              <div className="bg-gray-50 rounded-2xl border border-gray-100 overflow-hidden">
                <table className="w-full text-sm text-left">
                  <tbody>
                    {Object.entries(product.specifications).map(([key, val], idx) => (
                      <tr key={idx} className="border-b border-gray-100 last:border-0 hover:bg-gray-100/50 transition-colors">
                        <td className="px-6 py-3.5 font-bold text-gray-500 w-1/3">{key}</td>
                        <td className="px-6 py-3.5 text-gray-800 font-semibold">{String(val)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {displaySku && (
            <div className="text-xs text-gray-400 font-mono">
              SKU: {displaySku}
            </div>
          )}

          <div className="pt-6 border-t border-gray-100">
            {displayStock > 0 ? (
              <div className="flex gap-4">
                <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl overflow-hidden h-12 w-28 shrink-0">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} className="flex-1 text-gray-500 hover:text-black font-bold">-</button>
                  <span className="w-8 text-center text-gray-900 font-bold">{qty}</span>
                  <button onClick={() => setQty(Math.min(displayStock, qty + 1))} className="flex-1 text-gray-500 hover:text-black font-bold">+</button>
                </div>
                <button onClick={handleAddToCart} className="flex-1 bg-black hover:bg-gray-800 text-white font-bold h-12 rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all">
                  <FiShoppingCart /> Add to Cart
                </button>
                <button
                  onClick={handleToggleWishlist}
                  className={`h-12 w-12 border rounded-xl flex items-center justify-center transition-all ${
                    isInWishlist
                      ? 'bg-red-50 border-red-200 text-red-500 shadow-sm shadow-red-500/10'
                      : 'bg-white border-gray-200 text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                  }`}
                  title={isInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
                >
                  <FiHeart className={`h-5 w-5 ${isInWishlist ? 'fill-current' : ''}`} />
                </button>
              </div>
            ) : (
              <button disabled className="w-full bg-gray-100 text-gray-400 cursor-not-allowed font-bold h-12 rounded-xl border">
                Out of Stock
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Review System */}
      <div className="mt-16 border-t border-gray-100 pt-12">
        <h2 className="text-2xl font-bold flex items-center gap-2 mb-8">
          <FiMessageSquare /> Customer Feedback
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Form */}
          <div className="bg-gray-50 border border-gray-100 rounded-3xl p-6 h-fit">
            <h3 className="text-lg font-bold mb-4">Write a review</h3>
            {user ? (
              <form onSubmit={submitReview} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-1.5">Rating</label>
                  <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-black font-semibold">
                    <option value="5">5 ★ (Excellent)</option>
                    <option value="4">4 ★ (Good)</option>
                    <option value="3">3 ★ (Average)</option>
                    <option value="2">2 ★ (Fair)</option>
                    <option value="1">1 ★ (Poor)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-1.5">Comment</label>
                  <textarea rows="4" value={comment} onChange={(e) => setComment(e.target.value)} className="w-full bg-white border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-1 focus:ring-black resize-none" placeholder="Share your experience..." required />
                </div>
                <button type="submit" disabled={reviewLoading} className="w-full bg-black text-white hover:bg-gray-800 font-bold py-2.5 rounded-xl text-sm transition-all">
                  {reviewLoading ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-500 text-sm mb-4">Please log in to write a product review.</p>
                <Link to="/login" className="bg-black text-white font-bold py-2 px-6 rounded-xl text-sm hover:bg-gray-800 transition-all inline-block">Login</Link>
              </div>
            )}
          </div>

          {/* List */}
          <div className="lg:col-span-2 space-y-6">
            {reviewsList.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-3xl border border-gray-100">
                <FiStar className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                <h4 className="font-bold text-gray-700">No reviews yet</h4>
                <p className="text-gray-500 text-xs mt-1">Be the first to review this product!</p>
              </div>
            ) : (
              reviewsList.map((r) => (
                <div key={r._id} className="bg-gray-50 border border-gray-100 rounded-2xl p-6 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-gray-900">{r.user?.name || 'Customer'}</span>
                    <div className="flex items-center gap-1 bg-white border border-gray-200 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                      <FiStar className="text-yellow-500 fill-yellow-500 h-3.5 w-3.5" />
                      {r.rating}
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed">{r.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
