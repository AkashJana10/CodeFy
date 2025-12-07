import { CheckCircle, XCircle, Clock, Play } from "lucide-react";

const ConsoleContent = ({
  activeTab,
  customTestCase,
  setCustomTestCase,
  consoleOutput,
  submissionResult,
  getStatusColor,
  problem,
}) => {
  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "accepted":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "wrong answer":
        return <XCircle className="w-5 h-5 text-red-500" />;
      case "pending":
        return <Clock className="w-5 h-5 text-yellow-500" />;
      default:
        return <Play className="w-5 h-5 text-gray-500" />;
    }
  };

  if (activeTab === "testcase") {
    return (
      <div className="p-4 flex-1 overflow-y-auto">
        <label className="text-gray-400 text-sm mb-3 block font-medium">
          Custom Test Case:
        </label>
        <textarea
          value={customTestCase}
          onChange={(e) => setCustomTestCase(e.target.value)}
          placeholder={
            problem.visibleTestCase?.[0]?.input ||
            "Enter your test case input..."
          }
          className="w-full h-32 bg-gray-800 border border-gray-700 rounded-lg p-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono transition-all"
        />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-gray-900">
      <div className="p-4">
        {submissionResult && (
          <div className="mb-4">
            <div
              className={`text-lg font-semibold ${getStatusColor(
                submissionResult.status
              )}`}
            >
              {submissionResult.status}
            </div>
            {submissionResult.runtime && (
              <div className="text-gray-400 text-sm mt-1">
                Runtime: {submissionResult.runtime}ms
              </div>
            )}
            {submissionResult.memory && (
              <div className="text-gray-400 text-sm mt-1">
                Memory: {submissionResult.memory}kb
              </div>
            )}
            {submissionResult.passedTestCases && (
              <div className="text-gray-400 text-sm mt-1">
                TotalTestCasesPased: {submissionResult.passedTestCases}/
                {submissionResult.totalTestCases}
              </div>
            )}
          </div>
        )}

        {/* Console Output Display */}
        <pre className="font-mono whitespace-pre-wrap break-words leading-relaxed">
          {consoleOutput ? (
            consoleOutput === "Wrong Answer" ? (
              <div className="text-red-400 space-y-2">
                <div className="flex items-center gap-2 text-lg font-semibold">
                  {getStatusIcon(consoleOutput)}
                  <span>Status: {consoleOutput}</span>
                </div>
              </div>
            ) : (
              <div className="text-green-400 space-y-2">
                <div className="flex items-center gap-2 text-lg font-semibold">
                  {getStatusIcon(consoleOutput)}
                  <span>Status: {consoleOutput}</span>
                </div>
              </div>
            )
          ) : (
            <div className="text-gray-400 text-base flex items-center gap-2">
              <Play className="w-4 h-4" />
              Click "Run Code" or "Submit" to see results...
            </div>
          )}
        </pre>
      </div>
    </div>
  );
};

export default ConsoleContent;
