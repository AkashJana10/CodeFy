import {
  FileText,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  Video,
  Star,
} from "lucide-react";
import { NavLink } from "react-router";
import { useState } from "react";

const ProblemList = ({ 
  problems, 
  onEdit, 
  onDelete, 
  loading, 
  onVideoDelete, 
  videosMap,
  searchTerm,
  selectedTags,
  onAddPOTD,
  addingPOTD // Receive loading state from parent
}) => {
  const [deletingVideoId, setDeletingVideoId] = useState(null);

  const getDifficultyColor = (difficulty) => {
    const colors = {
      easy: "bg-emerald-100 text-emerald-800 border-emerald-200",
      medium: "bg-amber-100 text-amber-800 border-amber-200",
      hard: "bg-rose-100 text-rose-800 border-rose-200",
    };
    return colors[difficulty] || "bg-slate-100 text-slate-800 border-slate-200";
  };

  const getTagColor = (tag) => {
    const colors = {
      array: "bg-blue-100 text-blue-800 border-blue-200",
      math: "bg-green-100 text-green-800 border-green-200",
      string: "bg-purple-100 text-purple-800 border-purple-200",
      linkedList: "bg-orange-100 text-orange-800 border-orange-200",
      stack: "bg-red-100 text-red-800 border-red-200",
      queue: "bg-pink-100 text-pink-800 border-pink-200",
      dp: "bg-indigo-100 text-indigo-800 border-indigo-200",
      graph: "bg-teal-100 text-teal-800 border-teal-200",
      tree: "bg-lime-100 text-lime-800 border-lime-200",
      map: "bg-cyan-100 text-cyan-800 border-cyan-200",
      heap: "bg-amber-100 text-amber-800 border-amber-200",
      trie: "bg-violet-100 text-violet-800 border-violet-200",
      segmentTree: "bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200",
      bitMagic: "bg-rose-100 text-rose-800 border-rose-200",
      "hash-table": "bg-sky-100 text-sky-800 border-sky-200",
      "two-pointers": "bg-emerald-100 text-emerald-800 border-emerald-200",
      "binary-search": "bg-yellow-100 text-yellow-800 border-yellow-200",
      sorting: "bg-gray-100 text-gray-800 border-gray-200",
      recursion: "bg-blue-100 text-blue-800 border-blue-200",
      backtracking: "bg-purple-100 text-purple-800 border-purple-200",
    };
    return colors[tag] || "bg-slate-100 text-slate-800 border-slate-200";
  };

  const handleVideoDelete = async (problemId) => {
    if (!onVideoDelete) {
      console.error("onVideoDelete function is not provided");
      return;
    }

    const isConfirmed = window.confirm(
      "Are you sure you want to delete the video for this problem? This action cannot be undone."
    );

    if (!isConfirmed) return;

    setDeletingVideoId(problemId);
    try {
      await onVideoDelete(problemId);
    } catch (error) {
      console.error("Error deleting video:", error);
    } finally {
      setDeletingVideoId(null);
    }
  };

  const handleAddPOTD = async (problemId) => {
    if (!onAddPOTD) {
      console.error("onAddPOTD function is not provided");
      return;
    }

    const isConfirmed = window.confirm(
      "Are you sure you want to set this problem as Problem of the Day?"
    );

    if (!isConfirmed) return;

    try {
      await onAddPOTD(problemId);
    } catch (error) {
      console.error("Error setting POTD:", error);
      // Error is handled in the parent component
    }
  };
  
  const problemHasVideo = (problemId) => {
    return !!videosMap[problemId];
  };

  if (loading) {
    return <LoadingState />;
  }

  if (problems.length === 0) {
    return <EmptyState searchTerm={searchTerm} selectedTags={selectedTags} />;
  }

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/60 overflow-hidden">
      <TableHeader 
        problems={problems} 
        searchTerm={searchTerm}
        selectedTags={selectedTags}
      />
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <TableHead />
          <tbody className="divide-y divide-slate-200/60">
            {problems.map((problem) => (
              <ProblemRow 
                key={problem._id} 
                problem={problem} 
                onEdit={onEdit}
                onDelete={onDelete}
                onVideoDelete={handleVideoDelete}
                onAddPOTD={handleAddPOTD}
                deletingVideoId={deletingVideoId}
                addingPotdId={addingPOTD} // Use the prop from parent
                hasVideo={problemHasVideo(problem._id)}
                getDifficultyColor={getDifficultyColor}
                getTagColor={getTagColor}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const LoadingState = () => (
  <div className="flex justify-center items-center h-96">
    <div className="text-center">
      <Loader2 className="w-8 h-8 text-blue-600 mb-4 animate-spin mx-auto" />
      <p className="text-slate-600 font-medium">Loading problems...</p>
    </div>
  </div>
);

const EmptyState = ({ searchTerm, selectedTags }) => (
  <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/60 p-12 text-center">
    <div className="max-w-md mx-auto">
      <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-2xl flex items-center justify-center">
        <FileText className="w-8 h-8 text-slate-400" />
      </div>
      <h3 className="text-lg font-semibold text-slate-800 mb-2">
        {searchTerm || selectedTags.length > 0 ? "No matching problems found" : "No problems yet"}
      </h3>
      <p className="text-slate-500">
        {searchTerm || selectedTags.length > 0 
          ? "Try adjusting your search terms or filters to find what you're looking for."
          : "Get started by creating your first coding problem."
        }
      </p>
    </div>
  </div>
);

const TableHeader = ({ problems, searchTerm, selectedTags }) => {
  const hasActiveFilters = searchTerm || selectedTags.length > 0;
  
  return (
    <div className="px-6 py-4 border-b border-slate-200/60">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">All Problems</h2>
          <p className="text-sm text-slate-500 mt-1">
            {problems?.length} problem{problems?.length !== 1 ? "s" : ""} found 
            {hasActiveFilters && " (filtered)"}
          </p>
        </div>
        
        {hasActiveFilters && (
          <div className="flex items-center gap-2">
            {searchTerm && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
                Search: "{searchTerm}"
              </span>
            )}
            {selectedTags.length > 0 && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800">
                Tags: {selectedTags.length} selected
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const TableHead = () => (
  <thead>
    <tr className="border-b border-slate-200/60 bg-slate-50/50">
      <th className="text-left py-4 pl-6 font-semibold text-slate-700 text-sm">Problem</th>
      <th className="text-center py-4 px-6 font-semibold text-slate-700 text-sm">Difficulty</th>
      <th className="text-center py-4 px-6 font-semibold text-slate-700 text-sm">Tags</th>
      <th className="text-center py-4 px-6 font-semibold text-slate-700 text-sm">Test Cases</th>
      <th className="text-center py-4 px-6 font-semibold text-slate-700 text-sm">Video Actions</th>
      <th className="text-center py-4 px-6 font-semibold text-slate-700 text-sm">POTD</th>
      <th className="text-center py-4 px-6 font-semibold text-slate-700 text-sm">Problem Actions</th>
    </tr>
  </thead>
);

const ProblemRow = ({ 
  problem, 
  onEdit, 
  onDelete, 
  onVideoDelete, 
  onAddPOTD, 
  deletingVideoId, 
  addingPotdId, 
  hasVideo, 
  getDifficultyColor, 
  getTagColor 
}) => (
  <tr className="hover:bg-slate-50/50 transition-colors group">
    <ProblemInfo problem={problem} />
    <DifficultyCell problem={problem} getDifficultyColor={getDifficultyColor} />
    <TagsCell problem={problem} getTagColor={getTagColor} />
    <TestCasesCell problem={problem} />
    <VideoActionsCell 
      problem={problem} 
      onVideoDelete={onVideoDelete}
      deletingVideoId={deletingVideoId}
      hasVideo={hasVideo}
    />
    <POTDActionsCell 
      problem={problem} 
      onAddPOTD={onAddPOTD}
      addingPotdId={addingPotdId}
    />
    <ProblemActionsCell problem={problem} onEdit={onEdit} onDelete={onDelete} />
  </tr>
);

const ProblemInfo = ({ problem }) => (
  <td className="py-4 px-6">
    <div className="flex items-start space-x-4">
      <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl flex items-center justify-center mt-1">
        <FileText className="w-5 h-5 text-blue-600" />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-1">
          {problem?.title}
        </h3>
        <p className="text-sm text-slate-500 mt-1 line-clamp-2">
          {problem?.description}
        </p>
      </div>
    </div>
  </td>
);

const DifficultyCell = ({ problem, getDifficultyColor }) => (
  <td className="py-4 px-6">
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getDifficultyColor(problem?.difficulty)}`}>
      {problem.difficulty?.charAt(0).toUpperCase() + problem.difficulty?.slice(1)}
    </span>
  </td>
);

const TagsCell = ({ problem, getTagColor }) => (
  <td className="py-4 px-6">
    <div className="flex flex-wrap gap-1 justify-center max-w-[200px]">
      {problem.tags && Array.isArray(problem.tags) ? (
        problem.tags.slice(0, 3).map((tag, index) => (
          <span
            key={tag}
            className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium border ${getTagColor(tag)}`}
            title={tag}
          >
            {tag.replace('-', ' ')}
            {index === 2 && problem.tags.length > 3 && (
              <span className="ml-1 text-xs">+{problem.tags.length - 3}</span>
            )}
          </span>
        ))
      ) : (
        <span className="text-xs text-slate-400 italic">No tags</span>
      )}
    </div>
  </td>
);

const TestCasesCell = ({ problem }) => (
  <td className="py-4 px-6">
    <div className="flex items-center space-x-4 text-sm text-slate-600 justify-center">
      <div className="flex items-center space-x-1">
        <Eye className="w-4 h-4 text-slate-400" />
        <span>{problem.visibleTestCase?.length || 0} visible</span>
      </div>
      <div className="flex items-center space-x-1">
        <EyeOff className="w-4 h-4 text-slate-400" />
        <span>{problem.hiddenTestCase?.length || 0} hidden</span>
      </div>
    </div>
  </td>
);

const VideoActionsCell = ({ problem, onVideoDelete, deletingVideoId, hasVideo }) => {
  return (
    <td className="py-4 px-6">
      <div className="flex items-center space-x-2 justify-center">
        <NavLink
          to={`/admin/video-upload/${problem._id}`}
          className="inline-flex items-center px-3 py-2 text-sm font-medium text-green-600 bg-gray-100 rounded-lg hover:bg-green-100 transition-colors group/btn"
        >
          <Video className="w-4 h-4 mr-1.5 group-hover/btn:scale-110 transition-transform" />
          {hasVideo ? "Replace" : "Upload"}
        </NavLink>
        
        {hasVideo && (
          <button
            onClick={() => onVideoDelete(problem._id)}
            disabled={deletingVideoId === problem._id}
            className="inline-flex items-center px-3 py-2 text-sm font-medium text-rose-600 bg-rose-50 rounded-lg hover:bg-rose-100 transition-colors group/btn disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {deletingVideoId === problem._id ? (
              <>
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4 mr-1.5 group-hover/btn:scale-110 transition-transform" />
                Delete
              </>
            )}
          </button>
        )}
      </div>
    </td>
  );
};

const POTDActionsCell = ({ problem, onAddPOTD, addingPotdId }) => {
  return (
    <td className="py-4 px-6">
      <div className="flex items-center justify-center">
        <button
          onClick={() => onAddPOTD(problem._id)}
          disabled={addingPotdId === problem._id}
          className="inline-flex items-center px-3 py-2 text-sm font-medium text-yellow-600 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors group/btn disabled:opacity-50 disabled:cursor-not-allowed"
          title="Set as Problem of the Day"
        >
          {addingPotdId === problem._id ? (
            <>
              <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
              Adding...
            </>
          ) : (
            <>
              <Star className="w-4 h-4 mr-1.5 group-hover/btn:scale-110 transition-transform" />
              Add POTD
            </>
          )}
        </button>
      </div>
    </td>
  );
};

const ProblemActionsCell = ({ problem, onEdit, onDelete }) => (
  <td className="py-4 px-6">
    <div className="flex items-center space-x-2 justify-center">
      <button
        onClick={() => onEdit(problem)}
        className="inline-flex items-center px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors group/btn"
      >
        <Edit className="w-4 h-4 mr-1.5 group-hover/btn:scale-110 transition-transform" />
        Edit
      </button>
      <button
        onClick={() => onDelete(problem._id)}
        className="inline-flex items-center px-3 py-2 text-sm font-medium text-rose-600 bg-rose-50 rounded-lg hover:bg-rose-100 transition-colors group/btn"
      >
        <Trash2 className="w-4 h-4 mr-1.5 group-hover/btn:scale-110 transition-transform" />
        Delete
      </button>
    </div>
  </td>
);

export default ProblemList;