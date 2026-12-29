const SkeletonCard = () => {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-3xl overflow-hidden shadow-xl animate-pulse">
      <div className="h-64 sm:h-72 bg-gray-800 w-full relative">
        <div className="absolute top-4 left-4 h-6 w-16 bg-gray-700 rounded-full"></div>
      </div>
      <div className="p-6">
        <div className="flex justify-between items-start mb-2">
          <div className="h-6 bg-gray-800 rounded w-3/4"></div>
        </div>
        
        <div className="flex items-center gap-2 mb-4">
          <div className="h-4 bg-gray-800 rounded w-1/4"></div>
          <div className="h-4 bg-gray-800 rounded w-8"></div>
        </div>
        
        <div className="flex items-center justify-between mt-6">
          <div className="h-8 bg-gray-800 rounded w-20"></div>
          <div className="h-10 bg-gray-800 rounded-xl w-10"></div>
        </div>
      </div>
    </div>
  );
};

export default SkeletonCard;
