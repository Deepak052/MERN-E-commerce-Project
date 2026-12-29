import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Loader from '../components/Loader';
import { FiChevronRight, FiFolder } from 'react-icons/fi';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await api.get('/categories');
        setCategories(data.data || data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  if (loading) return <Loader fullPage />;

  const parentCategories = categories.filter(c => !c.parentCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 bg-white text-gray-900">
      <h1 className="text-4xl font-extrabold mb-8 tracking-tight">Browse Categories</h1>

      {parentCategories.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-gray-200 rounded-3xl">
          <FiFolder className="h-16 w-16 mx-auto text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold text-gray-700">No categories found</h2>
          <p className="text-gray-500 mt-2">Check back soon for active product collections!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {parentCategories.map((parent) => {
            const children = categories.filter(c => c.parentCategory && c.parentCategory._id === parent._id);
            return (
              <div key={parent._id} className="bg-gray-50 border border-gray-100 rounded-3xl p-6 hover:shadow-lg transition-all">
                <Link to={`/search?category=${parent.slug}`} className="flex items-center justify-between text-xl font-bold text-gray-900 hover:text-indigo-600 mb-4">
                  {parent.name}
                  <FiChevronRight />
                </Link>
                {children.length > 0 ? (
                  <ul className="space-y-2.5">
                    {children.map((child) => (
                      <li key={child._id}>
                        <Link to={`/search?category=${child.slug}`} className="text-gray-600 hover:text-black hover:underline text-sm font-semibold flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
                          {child.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-400 text-xs italic">No subcategories listed yet.</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Categories;
