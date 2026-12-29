import React, { useState } from 'react';
import { FiEdit2, FiTrash2, FiCheck, FiX } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import Loader from '../Loader';

const AdminProducts = ({ products, loading, handleDeleteProduct, handleUpdateFeatureStatus }) => {
  const [subTab, setSubTab] = useState('all'); // 'all' or 'pending'

  const displayedProducts = products?.filter(p => {
    if (subTab === 'pending') {
      return p.featureStatus === 'pending';
    }
    return true;
  });

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
      <div className="p-4 border-b border-gray-200 bg-gray-50 flex gap-4">
        <button
          onClick={() => setSubTab('all')}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
            subTab === 'all' ? 'bg-white shadow border border-gray-200 text-gray-900' : 'text-gray-500 hover:text-gray-900'
          }`}
        >
          All Products
        </button>
        <button
          onClick={() => setSubTab('pending')}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-2 ${
            subTab === 'pending' ? 'bg-white shadow border border-gray-200 text-gray-900' : 'text-gray-500 hover:text-gray-900'
          }`}
        >
          Feature Requests
          {products?.filter(p => p.featureStatus === 'pending').length > 0 && (
            <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
              {products.filter(p => p.featureStatus === 'pending').length}
            </span>
          )}
        </button>
      </div>

      <div className="overflow-x-auto">
        {loading ? <Loader /> : (
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 font-semibold tracking-wider">Product</th>
                <th className="px-6 py-4 font-semibold tracking-wider">Price</th>
                <th className="px-6 py-4 font-semibold tracking-wider">Category</th>
                <th className="px-6 py-4 font-semibold tracking-wider">Stock</th>
                {subTab === 'pending' ? (
                   <th className="px-6 py-4 font-semibold tracking-wider text-center">Feature Request</th>
                ) : (
                   <th className="px-6 py-4 font-semibold tracking-wider text-center">Trending</th>
                )}
                <th className="px-6 py-4 font-semibold tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {displayedProducts?.map((product) => (
                <tr key={product._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900 flex items-center gap-3">
                    <img src={(typeof product.images?.[0] === 'string' ? product.images[0] : product.images?.[0]?.url) || 'https://via.placeholder.com/40'} alt="" className="w-10 h-10 rounded shadow-sm object-cover bg-gray-100 border border-gray-200" />
                    <span className="truncate max-w-[200px]">{product.title}</span>
                  </td>
                  <td className="px-6 py-4 font-medium">₹{product.price.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {product.category?.name || product.category}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${product.stock > 10 ? 'bg-green-100 text-green-800' : product.stock > 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                      {product.stock}
                    </span>
                  </td>
                  
                  {subTab === 'pending' ? (
                     <td className="px-6 py-4 text-center">
                        <div className="flex justify-center gap-2">
                          <button 
                            onClick={() => handleUpdateFeatureStatus(product._id, 'approved', true)}
                            className="flex items-center gap-1 px-3 py-1 bg-green-50 text-green-700 hover:bg-green-100 rounded-lg text-xs font-semibold transition"
                          >
                             <FiCheck /> Approve
                          </button>
                          <button 
                            onClick={() => handleUpdateFeatureStatus(product._id, 'rejected', false)}
                            className="flex items-center gap-1 px-3 py-1 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg text-xs font-semibold transition"
                          >
                             <FiX /> Reject
                          </button>
                        </div>
                     </td>
                  ) : (
                    <td className="px-6 py-4 text-center">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          className="sr-only peer" 
                          checked={product.isTrending || false} 
                          onChange={(e) => handleUpdateFeatureStatus(product._id, product.featureStatus, e.target.checked)}
                        />
                        <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600"></div>
                      </label>
                    </td>
                  )}

                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Link to={`/admin/edit-product/${product._id}`} className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                        <FiEdit2 className="w-4 h-4" />
                      </Link>
                      <button onClick={() => handleDeleteProduct(product._id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {(!displayedProducts || displayedProducts.length === 0) && (
                <tr>
                   <td colSpan={subTab === 'pending' ? "6" : "6"} className="px-6 py-8 text-center text-gray-500 font-medium">
                     No products found.
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminProducts;
