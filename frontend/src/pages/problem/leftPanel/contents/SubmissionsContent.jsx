import { useEffect, useState } from "react";
import axiosClient from "../../../../utils/axiosClient";

const SubmissionsContent = ({ problemId }) => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        setLoading(true);
        const res = await axiosClient.get(`/problem/submission/${problemId}`);
        const submissionsData = res.data?.submissionProblem || [];
        
        // Sort submissions by date in descending order (most recent first)
        const sortedSubmissions = submissionsData.sort((a, b) => {
          return new Date(b.updatedAt) - new Date(a.updatedAt);
        });
        
        setSubmissions(sortedSubmissions);
      } catch (err) {
        setError("Failed to fetch submissions");
        console.error("Error fetching submissions:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSubmissions();
  }, [problemId]);

  const openCodeModal = (submission) => {
    setSelectedSubmission(submission);
  };

  const closeCodeModal = () => {
    setSelectedSubmission(null);
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "accepted":
        return "text-green-400";
      case "wrong answer":
        return "text-red-400";
      case "time limit exceeded":
        return "text-yellow-400";
      case "runtime error":
        return "text-orange-400";
      case "compilation error":
        return "text-purple-400";
      case "memory limit exceeded":
        return "text-blue-400";
      default:
        return "text-gray-400";
    }
  };

  const getStatusText = (status) => {
    switch (status?.toLowerCase()) {
      case "accepted":
        return "Accepted";
      case "wrong_answer":
        return "Wrong Answer";
      case "time_limit_exceeded":
        return "Time Limit Exceeded";
      case "runtime_error":
        return "Runtime Error";
      case "compilation_error":
        return "Compilation Error";
      case "memory_limit_exceeded":
        return "Memory Limit Exceeded";
      default:
        return status || "Unknown";
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Unknown time";

    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now - date;
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    if (diffInDays === 1) return "1 day ago";
    if (diffInDays < 7) return `${diffInDays} days ago`;

    return date.toLocaleDateString();
  };

  const formatRuntime = (runtime) => {
    if (!runtime) return "N/A";
    return `${runtime}ms`;
  };

  const formatMemory = (memory) => {
    if (!memory) return "N/A";
    return `${(memory / 1024 / 1024).toFixed(1)}MB`;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-white mb-4">Your Submissions</h1>
        <div className="flex justify-center items-center py-8">
          <div className="text-white">Loading submissions...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-white mb-4">Your Submissions</h1>
        <div className="bg-red-900/20 border border-red-700 rounded-lg p-4">
          <div className="text-red-400">{error}</div>
        </div>
      </div>
    );
  }

  if (submissions.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-white mb-4">Your Submissions</h1>
        <div className="bg-gray-800 rounded-lg p-8 text-center border border-gray-700">
          <div className="text-gray-400 text-lg mb-2">No submissions yet</div>
          <div className="text-gray-500 text-sm">
            Submit your solution to see your submissions here
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white mb-4">Your Submissions</h1>

      {/* Code Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg w-full max-w-4xl max-h-[80vh] flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-gray-700">
              <h3 className="text-lg font-semibold text-white">
                Submission Code{" "}
                {selectedSubmission.language &&
                  `(${selectedSubmission.language})`}
              </h3>
              <button
                onClick={closeCodeModal}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-auto">
              <pre className="bg-gray-900 rounded-lg m-4 p-4 overflow-auto text-sm text-gray-300 whitespace-pre-wrap">
                {selectedSubmission.code || "No code available"}
              </pre>
            </div>

            <div className="p-4 border-t border-gray-700 flex justify-between items-center">
              <div className="text-sm text-gray-400">
                Status:{" "}
                <span className={getStatusColor(selectedSubmission.status)}>
                  {getStatusText(selectedSubmission.status)}
                </span>
                {selectedSubmission.runtime &&
                  ` • Runtime: ${formatRuntime(selectedSubmission.runtime)}`}
                {selectedSubmission.memory &&
                  ` • Memory: ${formatMemory(selectedSubmission.memory)}`}
              </div>
              <button
                onClick={closeCodeModal}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submissions List - Now showing most recent first */}
      <div className="space-y-4">
        {submissions.map((submission) => (
          <div
            key={submission._id}
            className="bg-gray-800 rounded-lg p-4 border border-gray-700 hover:border-gray-600 transition-colors"
          >
            <div className="flex items-center justify-between mb-2">
              <span
                className={`${getStatusColor(submission.status)} font-medium`}
              >
                {getStatusText(submission.status)}
              </span>
              <span className="text-gray-400 text-sm">
                {formatDate(submission.updatedAt)}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="flex-1">
                {submission.status?.toLowerCase() === "accepted" && (
                  <div className="space-y-1">
                    <div className="text-gray-300 text-sm">
                      Runtime: {formatRuntime(submission.runtime)}
                      {submission.runtimeBeatPercent &&
                        ` (Beats ${submission.runtimeBeatPercent}%)`}
                    </div>
                    <div className="text-gray-300 text-sm">
                      Memory: {formatMemory(submission.memory)}
                      {submission.memoryBeatPercent &&
                        ` (Beats ${submission.memoryBeatPercent}%)`}
                    </div>
                    {submission.language && (
                      <div className="text-gray-300 text-sm">
                        Language: {submission.language}
                      </div>
                    )}
                  </div>
                )}

                {submission.status?.toLowerCase() === "wrong_answer" && (
                  <div className="text-gray-300 text-sm">
                    {submission.failedTestCase
                      ? `Failed on test case ${submission.failedTestCase}`
                      : "Wrong answer on one or more test cases"}
                    {submission.language && ` • ${submission.language}`}
                  </div>
                )}

                {submission.status?.toLowerCase() === "time_limit_exceeded" && (
                  <div className="text-gray-300 text-sm">
                    Time limit exceeded
                    {submission.failedTestCase &&
                      ` on test case ${submission.failedTestCase}`}
                    {submission.language && ` • ${submission.language}`}
                  </div>
                )}

                {submission.status?.toLowerCase() === "runtime_error" && (
                  <div className="text-gray-300 text-sm">
                    Runtime error
                    {submission.errorMessage && `: ${submission.errorMessage}`}
                    {submission.language && ` • ${submission.language}`}
                  </div>
                )}

                {submission.status?.toLowerCase() === "compilation_error" && (
                  <div className="text-gray-300 text-sm">
                    Compilation error
                    {submission.language && ` • ${submission.language}`}
                  </div>
                )}

                {submission.status?.toLowerCase() ===
                  "memory_limit_exceeded" && (
                  <div className="text-gray-300 text-sm">
                    Memory limit exceeded
                    {submission.failedTestCase &&
                      ` on test case ${submission.failedTestCase}`}
                    {submission.language && ` • ${submission.language}`}
                  </div>
                )}

                {/* For any other status */}
                {![
                  "accepted",
                  "wrong_answer",
                  "time_limit_exceeded",
                  "runtime_error",
                  "compilation_error",
                  "memory_limit_exceeded",
                ].includes(submission.status?.toLowerCase()) && (
                  <div className="text-gray-300 text-sm">
                    {getStatusText(submission.status)}
                    {submission.language && ` • ${submission.language}`}
                  </div>
                )}
              </div>

              {/* View Code Button */}
              <button
                onClick={() => openCodeModal(submission)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium whitespace-nowrap"
              >
                View Code
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SubmissionsContent;