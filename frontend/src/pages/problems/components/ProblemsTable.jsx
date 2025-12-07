import React from "react";
import { CheckCircle, Circle, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router";

const ProblemsTable = ({
  problems,
  solvedProblems,
  totalProblems,
  loadingMore,
  hasMore,
  lastProblemElementRef,
}) => {
  const navigate = useNavigate();
  const isProblemSolved = (problemId) => {
    return solvedProblems.some((sp) => sp._id === problemId);
  };

  const getDifficultyStyles = (difficulty) => {
    switch (difficulty) {
      case "easy":
        return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
      case "medium":
        return "bg-amber-500/15 text-amber-400 border-amber-500/30";
      case "hard":
        return "bg-rose-500/15 text-rose-400 border-rose-500/30";
      default:
        return "bg-slate-500/15 text-slate-400 border-slate-500/30";
    }
  };

  return (
    <div className="bg-slate-900/50 rounded-2xl border border-slate-700/50 backdrop-blur-sm shadow-xl shadow-black/20">
      {/* Table header */}
      <div className="px-6 py-5 border-b border-slate-700/50 bg-slate-800/20">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-white">Problems</h3>
          <span className="text-slate-400 text-sm bg-slate-800/50 px-3 py-1.5 rounded-lg border border-slate-700/50">
            {totalProblems} total
          </span>
        </div>
      </div>

      {/* Table content */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-800/30">
            <tr>
              <th className="text-left py-4 px-6 text-slate-400 text-sm font-semibold uppercase tracking-wider">
                Status
              </th>
              <th className="text-left py-4 px-6 text-slate-400 text-sm font-semibold uppercase tracking-wider">
                Title
              </th>
              <th className="text-left py-4 px-6 text-slate-400 text-sm font-semibold uppercase tracking-wider">
                Difficulty
              </th>
              <th className="text-left py-4 px-6 text-slate-400 text-sm font-semibold uppercase tracking-wider">
                Tags
              </th>
            </tr>
          </thead>
          <tbody>
            {problems.map((problem, index) => (
              <tr
                key={problem._id}
                ref={
                  index === problems.length - 1 ? lastProblemElementRef : null
                }
                className="border-b border-slate-700/30 hover:bg-slate-800/40 cursor-pointer group transition-all duration-200"
                onClick={() => navigate(`/problem/${problem._id}`)}
              >
                <td className="py-4 px-6">
                  <div className="flex items-center justify-center">
                    {isProblemSolved(problem._id) ? (
                      <CheckCircle className="w-5 h-5 text-emerald-500 fill-emerald-500/20" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-500" />
                    )}
                  </div>
                </td>
                <td className="py-4 px-6">
                  <span className="text-white font-medium group-hover:text-blue-400 transition-colors duration-200">
                    {problem.title}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <span
                    className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold border ${getDifficultyStyles(
                      problem.difficulty
                    )}`}
                  >
                    {problem.difficulty}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <div className="flex flex-wrap gap-1.5">
                    {problem.tags?.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 bg-slate-800/50 text-slate-300 rounded-lg text-xs font-medium border border-slate-700/50 hover:bg-slate-700/50 transition-colors duration-200"
                      >
                        {tag}
                      </span>
                    ))}
                    {problem.tags?.length > 2 && (
                      <span className="px-2.5 py-1 bg-slate-800/50 text-slate-400 rounded-lg text-xs font-medium border border-slate-700/50">
                        +{problem.tags.length - 2}
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Loading indicator for infinite scroll */}
        {loadingMore && (
          <div className="flex justify-center items-center py-8">
            <div className="flex items-center gap-3">
              <div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-500 border-t-transparent"></div>
              <span className="text-slate-400 text-sm">
                Loading more problems...
              </span>
            </div>
          </div>
        )}

        {/* End of list message */}
        {!hasMore && problems.length > 0 && (
          <div className="text-center py-8 text-slate-400 text-sm border-t border-slate-700/30">
            <div className="flex items-center justify-center gap-2">
              <TrendingUp className="w-4 h-4" />
              You've reached the end of the problems list
            </div>
          </div>
        )}

        {/* Empty state */}
        {problems.length === 0 && !loadingMore && (
          <div className="text-center py-16">
            <div className="flex flex-col items-center gap-3 max-w-sm mx-auto">
              <div className="w-12 h-12 bg-slate-800/50 rounded-xl flex items-center justify-center border border-slate-700/50">
                <TrendingUp className="w-6 h-6 text-slate-500" />
              </div>
              <div>
                <p className="text-slate-300 font-medium mb-1">
                  No problems found
                </p>
                <p className="text-slate-500 text-sm">
                  Try adjusting your filters to see more problems
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProblemsTable;
