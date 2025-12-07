import { useState } from "react";

const SolutionsContent = ({ solutions }) => {
  const [selectedLanguage, setSelectedLanguage] = useState("all");
  const [selectedSolution, setSelectedSolution] = useState(null);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [copiedSolutionId, setCopiedSolutionId] = useState(null);

  // Use the provided solutions array directly
  const solutionsData = solutions || [];

  // Get unique languages from solutions
  const languages = [
    { id: "all", name: "All Languages", count: solutionsData.length },
    ...Array.from(new Set(solutionsData.map((sol) => sol.language))).map(
      (lang) => ({
        id: lang,
        name: lang.charAt(0).toUpperCase() + lang.slice(1),
        count: solutionsData.filter((sol) => sol.language === lang).length,
      })
    ),
  ];

  const filteredSolutions =
    selectedLanguage === "all"
      ? solutionsData
      : solutionsData.filter((sol) => sol.language === selectedLanguage);

  const getLanguageColor = (language) => {
    const colors = {
      javascript: "bg-purple-500 text-white",
      python: "bg-green-600 text-white",
      java: "bg-cyan-600 text-white",
      "c++": "bg-blue-600 text-white",
    };
    return colors[language] || "bg-gray-600 text-white";
  };

  const getLanguageName = (language) => {
    const names = {
      javascript: "JavaScript",
      python: "Python",
      java: "Java",
      "c++": "C++",
    };
    return names[language] || language;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Recently";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleViewCode = (solution) => {
    setSelectedSolution(solution);
    setShowCodeModal(true);
  };

  const copyToClipboard = async (code, solutionId) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedSolutionId(solutionId);
      setTimeout(() => setCopiedSolutionId(null), 2000);
    } catch (err) {
      console.error("Failed to copy code:", err);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white mb-4">Solutions</h1>

      {/* Language Filter */}
      <div className="flex space-x-2 overflow-x-auto pb-2">
        {languages.map((lang) => (
          <button
            key={lang.id}
            onClick={() => setSelectedLanguage(lang.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              selectedLanguage === lang.id
                ? "bg-blue-600 text-white"
                : "bg-gray-700 text-gray-300 hover:bg-gray-600"
            }`}
          >
            {lang.name} ({lang.count})
          </button>
        ))}
      </div>

      {/* Solutions List */}
      <div className="space-y-4">
        {filteredSolutions.map((sol) => (
          <div
            key={sol._id}
            className="bg-gray-800 rounded-lg p-4 border border-gray-700 hover:border-gray-600 transition-colors"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="text-white font-semibold text-lg mb-1">
                  {sol.title || `${getLanguageName(sol.language)} Solution`}
                </h3>
                <p className="text-gray-300 text-sm mb-2">
                  {sol.description ||
                    `Solution written in ${getLanguageName(sol.language)}`}
                </p>

                <div className="flex items-center space-x-4 mb-3">
                  <span
                    className={`px-3 py-1.5 ${getLanguageColor(
                      sol.language
                    )} text-sm font-medium rounded`}
                  >
                    {getLanguageName(sol.language)}
                  </span>
                  {sol.complexity && (
                    <span className="text-yellow-400 text-sm font-medium">
                      {sol.complexity}
                    </span>
                  )}
                  {sol.upvotes && (
                    <span className="text-gray-400 text-sm">
                      ↑ {sol.upvotes} upvotes
                    </span>
                  )}
                </div>
              </div>

              {sol.acceptanceRate && (
                <div className="text-right ml-4">
                  <span className="text-green-400 text-sm font-medium">
                    {sol.acceptanceRate}% Acceptance
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between">
              <div className="text-gray-400 text-sm">
                By {sol.author || "Community"} • {formatDate(sol.timestamp)}
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => handleViewCode(sol)}
                  className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors"
                >
                  View Code
                </button>
                <button
                  onClick={() => copyToClipboard(sol.completeCode, sol._id)}
                  className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded transition-colors flex items-center space-x-1"
                >
                  <span>
                    {copiedSolutionId === sol._id ? "Copied!" : "Copy Code"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Code Modal */}
      {showCodeModal && selectedSolution && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-700">
              <div>
                <h3 className="text-white font-semibold text-lg">
                  {selectedSolution.title ||
                    `${getLanguageName(selectedSolution.language)} Solution`}
                </h3>
                <p className="text-gray-400 text-sm">
                  {getLanguageName(selectedSolution.language)} •{" "}
                  {selectedSolution.complexity || "Not specified"}
                </p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() =>
                    copyToClipboard(
                      selectedSolution.completeCode,
                      selectedSolution._id
                    )
                  }
                  className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors"
                >
                  {copiedSolutionId === selectedSolution._id
                    ? "Copied!"
                    : "Copy Code"}
                </button>
                <button
                  onClick={() => setShowCodeModal(false)}
                  className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded transition-colors"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="p-4 overflow-auto max-h-[calc(90vh-80px)]">
              <pre className="bg-gray-900 rounded p-4 overflow-x-auto text-sm">
                <code className="text-gray-100 whitespace-pre-wrap">
                  {selectedSolution.completeCode}
                </code>
              </pre>
            </div>
          </div>
        </div>
      )}

      {filteredSolutions.length === 0 && (
        <div className="text-center py-8">
          <div className="text-gray-400 text-lg">No solutions found</div>
          <div className="text-gray-500 text-sm mt-2">
            {solutionsData.length === 0
              ? "No solutions available for this problem."
              : "No solutions available for the selected language filter."}
          </div>
        </div>
      )}
    </div>
  );
};

export default SolutionsContent;
