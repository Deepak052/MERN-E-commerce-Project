import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTrendingProducts, fetchLatestProducts } from '../redux/productSlice';
import { fetchHomeLayout } from '../redux/layoutSlice';
import ProductCard from '../components/ProductCard';
import SkeletonCard from '../components/SkeletonCard';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FiChevronRight, FiSmartphone, FiMapPin, FiRefreshCw, FiShoppingBag, FiArrowRight, FiSearch } from 'react-icons/fi';

const Home = () => {
  const dispatch = useDispatch();

  const { trendingProducts, latestProducts, loading: productsLoading, error: productsError } = useSelector((state) => state.products);
  const {
    promoBanners,
    navLinks,
    heroSliders,
    visualCategories,
    loading: layoutLoading
  } = useSelector((state) => state.layout);

  useEffect(() => {
    dispatch(fetchHomeLayout());
    dispatch(fetchTrendingProducts());
    dispatch(fetchLatestProducts());
  }, [dispatch]);

  // Clean, robust boolean checks for empty states
  const hasPromo = promoBanners?.length > 0;
  const hasNavLinks = navLinks?.length > 0;
  const hasHero = heroSliders?.length > 0;
  const hasCategories = visualCategories?.length > 0;
  const hasTrending = trendingProducts?.length > 0;

  const activeHero = hasHero ? heroSliders[0] : null;
  const activePromo = hasPromo ? promoBanners[0] : null;

  return (
    <div className="bg-white min-h-screen animate-in fade-in duration-500">
      <Helmet>
        <title>ShopSphere | Welcome</title>
      </Helmet>

      {/* 1. App Promo Banner - Collapses if empty */}
      {!layoutLoading && hasPromo && (
        <div className="bg-[#f8f9fa] border-b border-gray-200 hidden md:block transition-all">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between text-sm py-2.5">
            <Link to={activePromo.link || '#'} className="flex items-center gap-6 font-bold text-gray-800 hover:text-green-600 transition-colors">
              <span className="flex items-center gap-2 uppercase tracking-wide">
                <FiSmartphone className="text-xl" /> {activePromo.title || 'Shop on the app'}
              </span>
              {activePromo.subtitle && (
                <span className="uppercase tracking-wide text-gray-500 hidden lg:inline">{activePromo.subtitle}</span>
              )}
            </Link>
            <div className="flex items-center gap-5 text-xs font-semibold text-gray-600">
              <div className="flex items-center gap-1.5"><FiMapPin className="text-green-600" /> Store pickup</div>
              <div className="flex items-center gap-1.5"><FiRefreshCw className="text-green-600" /> Easy returns</div>
              <div className="flex items-center gap-1.5 bg-green-500 text-white px-2.5 py-1 rounded-md shadow-sm"><FiShoppingBag /> Arrives today</div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Secondary Navigation Links - Collapses if empty */}
      {!layoutLoading && hasNavLinks && (
        <div className="border-b border-gray-100 shadow-sm hidden md:block">
          <div className="max-w-[1400px] mx-auto px-4 flex justify-center gap-10 py-3 text-sm font-medium text-gray-600">
            {navLinks.map((link) => (
              <Link
                key={link._id}
                to={link.link}
                className="hover:text-black hover:underline underline-offset-8 decoration-2 decoration-black transition-all"
              >
                {link.title}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Main Content Container - Uses flex gap to prevent weird spacing if sections are missing */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col gap-12 sm:gap-16">

        {/* 3. Hero Split Banner */}
        {layoutLoading ? (
          <div className="flex flex-col md:flex-row w-full h-[400px] md:h-[480px] rounded-2xl overflow-hidden shadow-sm border border-gray-100">
            <div className="w-full md:w-[35%] bg-gray-50 p-8 flex flex-col justify-center gap-4">
              <div className="w-24 h-6 bg-gray-200 animate-pulse rounded"></div>
              <div className="w-3/4 h-12 bg-gray-200 animate-pulse rounded"></div>
              <div className="w-1/2 h-16 bg-gray-200 animate-pulse rounded"></div>
            </div>
            <div className="w-full md:w-[65%] h-full bg-gray-100 animate-pulse"></div>
          </div>
        ) : hasHero && (
          <div className="flex flex-col md:flex-row w-full h-auto md:h-[480px] group cursor-pointer relative rounded-2xl overflow-hidden shadow-sm border border-gray-100">
            <div className="w-full md:w-[35%] bg-[#f4f4f4] p-8 md:p-12 flex flex-col justify-center items-start z-10">
              {activeHero.subtitle && (
                <span className="bg-[#b3e600] text-black text-[10px] sm:text-xs font-bold uppercase tracking-widest px-3 py-1.5 mb-6 rounded-sm">
                  {activeHero.subtitle}
                </span>
              )}
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-light text-black mb-2 tracking-tight leading-none">
                {activeHero.title}
              </h2>
              {activeHero.discountPercent > 0 && (
                <div className="flex items-baseline mb-8">
                  <span className="text-7xl sm:text-8xl lg:text-9xl font-black text-[#b3e600] tracking-tighter leading-none">
                    {activeHero.discountPercent}
                  </span>
                  <div className="flex flex-col ml-1 sm:ml-2">
                    <span className="text-3xl sm:text-4xl font-black text-black leading-none">%</span>
                    <span className="text-xl sm:text-2xl font-bold text-black leading-none">off</span>
                  </div>
                </div>
              )}
              <Link
                to={activeHero.link || '/'}
                className="mt-auto bg-black text-white px-8 py-3.5 text-sm font-bold uppercase tracking-widest hover:bg-gray-800 transition-colors rounded-none flex items-center gap-2"
              >
                Shop Now <FiArrowRight />
              </Link>
            </div>

            <div className="w-full md:w-[65%] h-[300px] md:h-full relative overflow-hidden bg-gray-100">
              {activeHero.image?.url && (
                <img
                  src={activeHero.image.url}
                  alt={activeHero.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 ease-out"
                />
              )}
            </div>

            {heroSliders.length > 1 && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2.5 z-20">
                {heroSliders.map((_, idx) => (
                  <div key={idx} className={`h-1.5 rounded-full transition-all duration-300 ${idx === 0 ? 'w-8 bg-gray-800' : 'w-2 bg-black/30 backdrop-blur-sm'}`}></div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 4. Visual Categories Row */}
        {layoutLoading ? (
          <div className="overflow-hidden">
            <div className="w-48 h-8 bg-gray-100 animate-pulse rounded mb-8"></div>
            <div className="flex gap-4 sm:gap-6 pb-4">
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="flex flex-col items-center gap-3 min-w-[120px] sm:min-w-[150px]">
                  <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gray-100 animate-pulse"></div>
                  <div className="w-16 h-4 bg-gray-100 animate-pulse rounded"></div>
                </div>
              ))}
            </div>
          </div>
        ) : hasCategories && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl sm:text-3xl font-light text-gray-800 tracking-tight">
                Search by <span className="font-bold">categories</span>
              </h3>
            </div>

            <div className="flex overflow-x-auto gap-4 sm:gap-8 pb-6 snap-x hide-scrollbar">
              {visualCategories.map((cat) => (
                <Link to={`/search?category=${cat.slug}`} key={cat._id} className="flex flex-col items-center gap-4 min-w-[100px] sm:min-w-[140px] group snap-start">
                  <div className="w-24 h-24 sm:w-36 sm:h-36 rounded-full overflow-hidden bg-[#f8f9fa] flex items-center justify-center group-hover:shadow-lg transition-all duration-300 border border-gray-100 p-1">
                    {(cat.thumbnail || cat.banner || cat.icon) && (
                      <img
                        src={cat.thumbnail || cat.banner || cat.icon}
                        alt={cat.name}
                        className="w-full h-full object-cover rounded-full group-hover:scale-110 transition-transform duration-700 ease-out"
                      />
                    )}
                  </div>
                  <span className="text-sm sm:text-base font-semibold text-gray-700 group-hover:text-black transition-colors">{cat.name}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* 5. Trending Products */}
        <div>
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl sm:text-3xl font-light text-gray-800 tracking-tight">
              Trending <span className="font-bold">Products</span>
            </h3>
            {hasTrending && (
              <Link to="/search" className="text-sm font-semibold text-gray-500 hover:text-black transition-colors flex items-center gap-1">
                View all <FiChevronRight />
              </Link>
            )}
          </div>

          {productsError ? (
            <div className="bg-red-50 text-red-600 border border-red-100 rounded-xl p-6 text-center">
              <p className="font-semibold mb-2">Failed to load trending products.</p>
              <p className="text-sm">{productsError}</p>
            </div>
          ) : !hasTrending && !productsLoading ? (
            <div className="bg-gray-50 border border-dashed border-gray-200 rounded-2xl p-12 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                <FiSearch className="w-8 h-8 text-gray-400" />
              </div>
              <h4 className="text-lg font-bold text-gray-900 mb-2">Check back soon!</h4>
              <p className="text-gray-500 max-w-md mb-6">
                We are currently updating our trending list with new recommendations.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12">
              {productsLoading
                ? Array(5).fill(0).map((_, i) => <SkeletonCard key={i} />)
                : trendingProducts.slice(0, 10).map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))
              }
            </div>
          )}
        </div>

        {/* 6. New Arrivals (Latest Products) */}
        <div>
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl sm:text-3xl font-light text-gray-800 tracking-tight">
              New <span className="font-bold">Arrivals</span>
            </h3>
            {latestProducts?.length > 0 && (
              <Link to="/search" className="text-sm font-semibold text-gray-500 hover:text-black transition-colors flex items-center gap-1">
                View all <FiChevronRight />
              </Link>
            )}
          </div>

          {!latestProducts || latestProducts.length === 0 ? (
            <div className="bg-gray-50 border border-dashed border-gray-200 rounded-2xl p-12 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                <FiSearch className="w-8 h-8 text-gray-400" />
              </div>
              <h4 className="text-lg font-bold text-gray-900 mb-2">Fresh products incoming!</h4>
              <p className="text-gray-500 max-w-md mb-6">
                Check back shortly to see our newest additions.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12">
              {productsLoading
                ? Array(5).fill(0).map((_, i) => <SkeletonCard key={i} />)
                : latestProducts.slice(0, 10).map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))
              }
            </div>
          )}
        </div>

      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
};

export default Home;