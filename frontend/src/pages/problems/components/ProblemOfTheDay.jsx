// components/ProblemOfTheDay.js
import { Crown, RefreshCw, CheckCircle, Clock, Zap, Activity } from "lucide-react";
import Stopwatch from "./StopWatch";

const ProblemOfTheDay = ({
  problemOfTheDay,
  loadingPotd,
  refreshingPotd,
  potdSubmissionStatus,
  onRefreshPotdStatus,
  onProblemOfTheDayClick,
  onRefreshUserData,
}) => {
  const handleRefresh = async () => {
    if (onRefreshUserData) {
      await onRefreshUserData();
    }
    if (onRefreshPotdStatus) {
      onRefreshPotdStatus();
    }
  };

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
      {/* Header */}
      <div className="flex justify-between items-center px-6 py-4 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-r from-purple-500 to-blue-500 rounded-2xl shadow-md">
            <Crown className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-white">
              Problem of the Day
            </h2>
            <p className="text-gray-400 text-sm">
              Solve today's featured challenge and keep your streak alive!
            </p>
          </div>
        </div>
        <Stopwatch/>

        <div className="flex items-center gap-3">
          {refreshingPotd ? (
            <div className="flex items-center gap-2 px-3 py-2 bg-gray-800 rounded-lg border border-gray-700">
              <RefreshCw className="w-4 h-4 text-orange-400 animate-spin" />
              <span className="text-sm text-gray-400">Checking...</span>
            </div>
          ) : potdSubmissionStatus ? (
            <div className="flex items-center gap-2 px-3 py-2 bg-green-500/20 border border-green-500/30 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <span className="text-sm font-medium text-green-400">
                Completed
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-2 bg-orange-500/20 border border-orange-500/30 rounded-lg">
              <Clock className="w-5 h-5 text-orange-400" />
              <span className="text-sm font-medium text-orange-400">
                Pending
              </span>
            </div>
          )}

          <button
            onClick={handleRefresh}
            className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg border border-gray-700 transition-all duration-200 hover:scale-105"
            title="Refresh status"
            disabled={refreshingPotd}
          >
            <RefreshCw
              className={`w-4 h-4 text-gray-400 ${
                refreshingPotd ? "animate-spin" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="px-6 py-5">
        {loadingPotd ? (
          <div className="animate-pulse space-y-2">
            <div className="h-4 bg-gray-700 rounded w-3/4"></div>
            <div className="h-3 bg-gray-700 rounded w-1/2"></div>
          </div>
        ) : problemOfTheDay ? (
          <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700 hover:border-gray-600 transition-all">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-white mb-2">
                  {problemOfTheDay.title}
                </h3>
                <div className="flex items-center gap-4">
                  <span
                    className={`px-3 py-1.5 rounded-full text-sm font-semibold border ${
                      problemOfTheDay.difficulty?.toLowerCase() === "easy"
                        ? "bg-green-500/20 text-green-300 border-green-500/30"
                        : problemOfTheDay.difficulty?.toLowerCase() === "medium"
                        ? "bg-yellow-500/20 text-yellow-300 border-yellow-500/30"
                        : "bg-red-500/20 text-red-300 border-red-500/30"
                    }`}
                  >
                    {problemOfTheDay.difficulty}
                  </span>

                  <div className="flex items-center gap-2 flex-wrap">
                    {problemOfTheDay.tags
                      ?.slice(0, 2)
                      .map((tag, index) => (
                        <span
                          key={index}
                          className="px-2.5 py-1 bg-gray-800 text-gray-300 rounded-lg text-xs border border-gray-700"
                        >
                          {tag}
                        </span>
                      ))}
                    {problemOfTheDay.tags?.length > 2 && (
                      <div
                        className="tooltip"
                        data-tip={problemOfTheDay.tags
                          .slice(2)
                          .join(", ")}
                      >
                        <span className="px-2 py-1 bg-gray-800 text-gray-400 rounded-lg text-xs border border-gray-700">
                          +{problemOfTheDay.tags.length - 2}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <button
                onClick={onProblemOfTheDayClick}
                className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 px-6 py-2.5 rounded-lg text-white font-semibold transition-all duration-200 hover:scale-105 shadow-md hover:shadow-purple-500/25 flex items-center gap-2"
              >
                <Zap className="w-4 h-4" />
                <span>Solve</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">
            <Activity className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p>No problem of the day available</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProblemOfTheDay;