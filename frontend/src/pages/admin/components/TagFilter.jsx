import { useState } from "react";

const TagFilter = ({ 
  availableTags, 
  allTags, 
  selectedTags, 
  onTagFilter, 
  onClearFilters, 
  hasActiveFilters 
}) => {
  const [showAllTags, setShowAllTags] = useState(false);

  const handleTagToggle = (tag) => {
    const newSelectedTags = selectedTags.includes(tag)
      ? selectedTags.filter(t => t !== tag)
      : [...selectedTags, tag];
    onTagFilter(newSelectedTags);
  };

  const tagsToShow = showAllTags ? allTags : availableTags;

  return (
    <div className="max-w-9xl mx-auto px-6 mb-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-800">Filter by Tags</h3>
          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <button
                onClick={onClearFilters}
                className="px-3 py-1 text-sm text-red-600 hover:text-red-700 border border-red-200 rounded-md hover:bg-red-50 transition-colors"
              >
                Clear All
              </button>
            )}
            <button
              onClick={() => setShowAllTags(!showAllTags)}
              className="px-3 py-1 text-sm text-blue-600 hover:text-blue-700 border border-blue-200 rounded-md hover:bg-blue-50 transition-colors"
            >
              {showAllTags ? "Show Used Only" : "Show All Tags"}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {tagsToShow.map(tag => (
            <button
              key={tag}
              onClick={() => handleTagToggle(tag)}
              className={`px-3 py-1.5 text-sm rounded-full border transition-all ${
                selectedTags.includes(tag)
                  ? "bg-blue-100 text-blue-800 border-blue-300 shadow-sm"
                  : "bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200"
              } ${
                !availableTags.includes(tag) && !selectedTags.includes(tag)
                  ? "opacity-50 cursor-not-allowed"
                  : "cursor-pointer"
              }`}
              disabled={!availableTags.includes(tag) && !selectedTags.includes(tag)}
              title={!availableTags.includes(tag) && !selectedTags.includes(tag) ? "No problems with this tag" : ""}
            >
              {tag}
              {selectedTags.includes(tag) && (
                <span className="ml-1">✓</span>
              )}
            </button>
          ))}
        </div>

        {selectedTags.length > 0 && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>Selected tags:</span>
              <div className="flex flex-wrap gap-1">
                {selectedTags.map(tag => (
                  <span
                    key={tag}
                    className="px-2 py-1 bg-blue-100 text-blue-800 rounded-md text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TagFilter;