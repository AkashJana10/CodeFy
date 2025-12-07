import {
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Wrench,
  Hourglass,
  Cpu,
} from "lucide-react";
import { NavLink } from "react-router";

const RecentSubmissions = ({ submissions }) => {
  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "accepted":
        return { icon: CheckCircle, color: "text-green-400" };
      case "wrong answer":
        return { icon: XCircle, color: "text-red-400" };
      case "time limit exceeded":
        return { icon: Clock, color: "text-yellow-400" };
      case "runtime error":
        return { icon: AlertCircle, color: "text-orange-400" };
      case "compilation error":
        return { icon: Wrench, color: "text-purple-400" };
      default:
        return { icon: Hourglass, color: "text-gray-400" };
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (ms) => {
    if (!ms) return "N/A";
    return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(2)}s`;
  };

  return (
    <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
      <h2 className="text-xl font-bold text-white mb-6">Recent Submissions</h2>

      {submissions && submissions.length > 0 ? (
        <div className="space-y-3">
          {submissions.map((submission, index) => {
            const statusInfo = getStatusIcon(submission.status);
            const IconComponent = statusInfo.icon;
            const difficulty =
              submission.problemId?.difficulty || submission.difficulty;

            return (
              <div
                key={submission._id || index}
                className="flex items-center justify-between p-4 bg-gray-800 rounded-lg border border-gray-700 hover:border-blue-400/50 transition-colors group"
              >
                <div className="flex items-center space-x-4 flex-1">
                  <IconComponent className={`w-6 h-6 ${statusInfo.color}`} />
                  <div className="flex-1 min-w-0">
                    <NavLink to={`/problem/${submission?.problemId?._id}`}>
                      <h3 className="text-white font-medium truncate group-hover:text-blue-500 transition-colors">
                        {submission.problemId?.title ||
                          `Problem ${submission.problemId}`}
                      </h3>
                    </NavLink>
                    <div className="flex items-center space-x-4 mt-2">
                      <span className="text-gray-400 text-sm">
                        {submission.language}
                      </span>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          difficulty === "easy"
                            ? "bg-green-400/20 text-green-400 border border-green-400/30"
                            : difficulty === "medium"
                            ? "bg-yellow-400/20 text-yellow-400 border border-yellow-400/30"
                            : difficulty === "hard"
                            ? "bg-red-400/20 text-red-400 border border-red-400/30"
                            : "bg-gray-400/20 text-gray-400 border border-gray-400/30"
                        }`}
                      >
                        {difficulty || "Unknown"}
                      </span>
                      {submission.executionTime && (
                        <span className="text-gray-400 text-sm flex items-center space-x-1">
                          <Cpu className="w-4 h-4" />
                          <span>{formatTime(submission.executionTime)}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-gray-300 text-sm">
                    {formatDate(submission.submittedAt || submission.createdAt)}
                  </p>
                  <p
                    className={`text-sm font-medium ${statusInfo.color} capitalize mt-1`}
                  >
                    {submission.status}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-8">
          <Hourglass className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">No submissions yet</p>
          <p className="text-gray-500 text-sm mt-2">
            Start solving problems to see your submissions here!
          </p>
        </div>
      )}
    </div>
  );
};

export default RecentSubmissions;
