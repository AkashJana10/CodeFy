import { Search, X, Filter, Tag, TrendingUp, CheckCircle, Clock } from 'lucide-react';

const ProblemsFilter = ({ filters, onFilterChange, allTags }) => {
  const handleClearFilters = () => {
    onFilterChange('search', '');
    onFilterChange('tags', 'all');
    onFilterChange('difficulty', 'all');
    onFilterChange('status', 'all');
  };

  const hasActiveFilters = 
    filters.search !== '' || 
    filters.tags !== 'all' || 
    filters.difficulty !== 'all' || 
    filters.status !== 'all';

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'text-green-400';
      case 'medium': return 'text-yellow-400';
      case 'hard': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'solved': return 'text-green-400';
      case 'todo': return 'text-orange-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
      {/* Clear Filters Button */}
      <div className="flex items-center gap-3">
        {hasActiveFilters && (
          <button 
            onClick={handleClearFilters}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-300 hover:text-white hover:bg-red-500/10 border border-red-500/30 hover:border-red-500/50 rounded-xl transition-all duration-200 group relative z-40"
          >
            <X className="w-4 h-4 group-hover:scale-110 transition-transform" />
            Clear Filters
          </button>
        )}
        
        {/* Active Filters Count Badge */}
        {hasActiveFilters && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 rounded-lg relative z-40">
            <Filter className="w-3.5 h-3.5 text-orange-400" />
            <span className="text-xs font-medium text-orange-300">
              {[
                filters.search !== '',
                filters.tags !== 'all',
                filters.difficulty !== 'all',
                filters.status !== 'all'
              ].filter(Boolean).length} active
            </span>
          </div>
        )}
      </div>
      
      {/* Filters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 w-full lg:w-auto relative z-40">
        {/* Search Input */}
        <div className="lg:col-span-2 relative group z-40">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
            <Search className="w-4 h-4 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
          </div>
          <input
            type="text"
            className="w-full bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all duration-200 hover:border-gray-600 relative z-40"
            placeholder="Search problems..."
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
          />
          {filters.search && (
            <button
              onClick={() => onFilterChange('search', '')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center hover:text-orange-400 transition-colors z-50"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Topics Filter */}
        <div className="relative group z-40">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
            <Tag className="w-4 h-4 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
          </div>
          <select
            className="w-full bg-gray-800 backdrop-blur-sm border border-gray-700 rounded-xl pl-10 pr-8 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all duration-200 hover:border-gray-600 appearance-none cursor-pointer relative z-40"
            value={filters.tags}
            onChange={(e) => onFilterChange('tags', e.target.value)}
          >
            <option value="all">All Topics</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none z-10">
            <div className="w-2 h-2 border-r-2 border-b-2 border-gray-400 transform rotate-45 -translate-y-1/2"></div>
          </div>
        </div>

        {/* Difficulty Filter */}
        <div className="relative group z-40">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
            <TrendingUp className="w-4 h-4 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
          </div>
          <select
            className={`w-full bg-gray-800 backdrop-blur-sm border border-gray-700 rounded-xl pl-10 pr-8 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all duration-200 hover:border-gray-600 appearance-none cursor-pointer relative z-40 ${getDifficultyColor(filters.difficulty)}`}
            value={filters.difficulty}
            onChange={(e) => onFilterChange('difficulty', e.target.value)}
          >
            <option value="all" className="text-gray-400">All Levels</option>
            <option value="easy" className="text-green-400">Easy</option>
            <option value="medium" className="text-yellow-400">Medium</option>
            <option value="hard" className="text-red-400">Hard</option>
          </select>
          <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none z-10">
            <div className="w-2 h-2 border-r-2 border-b-2 border-gray-400 transform rotate-45 -translate-y-1/2"></div>
          </div>
        </div>

        {/* Status Filter */}
        <div className="relative group z-40">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
            {filters.status === 'solved' ? (
              <CheckCircle className="w-4 h-4 text-green-400" />
            ) : filters.status === 'todo' ? (
              <Clock className="w-4 h-4 text-orange-400" />
            ) : (
              <Filter className="w-4 h-4 text-gray-400" />
            )}
          </div>
          <select
            className={`w-full bg-gray-800 backdrop-blur-sm border border-gray-700 rounded-xl pl-10 pr-8 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all duration-200 hover:border-gray-600 appearance-none cursor-pointer relative z-40 ${getStatusColor(filters.status)}`}
            value={filters.status}
            onChange={(e) => onFilterChange('status', e.target.value)}
          >
            <option value="all" className="text-gray-400">All Status</option>
            <option value="solved" className="text-green-400">Solved</option>
            <option value="todo" className="text-orange-400">Todo</option>
          </select>
          <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none z-10">
            <div className="w-2 h-2 border-r-2 border-b-2 border-gray-400 transform rotate-45 -translate-y-1/2"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProblemsFilter;