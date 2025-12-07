const StatsCards = ({ stats, filteredCount, activeFilters ,videosMap}) => {
  const { total, easy, medium, hard } = stats;

  return (
    <div className="max-w-9xl mx-auto px-6 py-6">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Problems</p>
              <p className="text-2xl font-bold text-gray-900">{total}</p>
            </div>
            {activeFilters && (
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                Showing: {filteredCount}
              </span>
            )}
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-green-200 p-4">
          <p className="text-sm font-medium text-gray-600">Easy</p>
          <p className="text-2xl font-bold text-green-600">{easy}</p>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-yellow-200 p-4">
          <p className="text-sm font-medium text-gray-600">Medium</p>
          <p className="text-2xl font-bold text-yellow-600">{medium}</p>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-red-200 p-4">
          <p className="text-sm font-medium text-gray-600">Hard</p>
          <p className="text-2xl font-bold text-red-600">{hard}</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-purple-200 p-4">
          <p className="text-sm font-medium text-gray-600">With Videos</p>
          <p className="text-2xl font-bold text-purple-600">
            {Object.entries(videosMap).length}
          </p>
        </div>
      </div>
    </div>
  );
};

export default StatsCards;