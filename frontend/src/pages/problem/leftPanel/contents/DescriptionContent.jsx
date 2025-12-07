import {
  Tag,
  CheckCircle,
  AlertCircle,
  XCircle,
  Layers,
  Type,
  List,
  GitBranch,
  Network,
  TrendingUp,
  Calculator,
  Database,
  Workflow,
  Binary,
  Search,
  SortAsc,
  Cpu,
} from "lucide-react";

const DescriptionContent = ({ problem }) => {
  // Tag icon mapping
  const getTagIcon = (tag) => {
    const iconMap = {
      array: <Layers className="w-3 h-3" />,
      math: <Calculator className="w-3 h-3" />,
      string: <Type className="w-3 h-3" />,
      linkedList: <List className="w-3 h-3" />,
      stack: <Database className="w-3 h-3" />,
      queue: <Workflow className="w-3 h-3" />,
      dp: <TrendingUp className="w-3 h-3" />,
      graph: <Network className="w-3 h-3" />,
      tree: <GitBranch className="w-3 h-3" />,
      map: <Database className="w-3 h-3" />,
      heap: <Workflow className="w-3 h-3" />,
      trie: <GitBranch className="w-3 h-3" />,
      segmentTree: <Binary className="w-3 h-3" />,
      bitMagic: <Cpu className="w-3 h-3" />,
      "hash-table": <Database className="w-3 h-3" />,
      "two-pointers": <SortAsc className="w-3 h-3" />,
      "binary-search": <Search className="w-3 h-3" />,
      sorting: <SortAsc className="w-3 h-3" />,
      recursion: <Workflow className="w-3 h-3" />,
      backtracking: <Workflow className="w-3 h-3" />,
    };
    return iconMap[tag] || <Tag className="w-3 h-3" />;
  };

  // Tag color mapping
  const getTagColor = (tag) => {
    const colorMap = {
      array: "bg-blue-500/20 border-blue-400/30 text-blue-200",
      math: "bg-green-500/20 border-green-400/30 text-green-200",
      string: "bg-purple-500/20 border-purple-400/30 text-purple-200",
      linkedList: "bg-orange-500/20 border-orange-400/30 text-orange-200",
      stack: "bg-red-500/20 border-red-400/30 text-red-200",
      queue: "bg-pink-500/20 border-pink-400/30 text-pink-200",
      dp: "bg-indigo-500/20 border-indigo-400/30 text-indigo-200",
      graph: "bg-teal-500/20 border-teal-400/30 text-teal-200",
      tree: "bg-lime-500/20 border-lime-400/30 text-lime-200",
      map: "bg-cyan-500/20 border-cyan-400/30 text-cyan-200",
      heap: "bg-amber-500/20 border-amber-400/30 text-amber-200",
      trie: "bg-violet-500/20 border-violet-400/30 text-violet-200",
      segmentTree: "bg-fuchsia-500/20 border-fuchsia-400/30 text-fuchsia-200",
      bitMagic: "bg-rose-500/20 border-rose-400/30 text-rose-200",
      "hash-table": "bg-sky-500/20 border-sky-400/30 text-sky-200",
      "two-pointers":
        "bg-emerald-500/20 border-emerald-400/30 text-emerald-200",
      "binary-search": "bg-yellow-500/20 border-yellow-400/30 text-yellow-200",
      sorting: "bg-gray-500/20 border-gray-400/30 text-gray-200",
      recursion: "bg-blue-500/20 border-blue-400/30 text-blue-200",
      backtracking: "bg-purple-500/20 border-purple-400/30 text-purple-200",
    };
    return colorMap[tag] || "bg-gray-500/20 border-gray-400/30 text-gray-200";
  };

  // Ensure tags is an array
  const tags = Array.isArray(problem.tags)
    ? problem.tags
    : [problem.tags || "array"];

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4 flex-wrap">
          <h1 className="text-2xl font-bold text-white">{problem.title}</h1>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-white border ${
              problem.difficulty === "easy"
                ? "bg-green-500/20 border-green-400/30"
                : problem.difficulty === "medium"
                ? "bg-yellow-500/20 border-yellow-400/30"
                : "bg-red-500/20 border-red-400/30"
            }`}
          >
            {problem.difficulty === "easy" && (
              <CheckCircle className="w-3 h-3" />
            )}
            {problem.difficulty === "medium" && (
              <AlertCircle className="w-3 h-3" />
            )}
            {problem.difficulty === "hard" && <XCircle className="w-3 h-3" />}
            {problem.difficulty?.charAt(0).toUpperCase() +
              problem.difficulty?.slice(1)}
          </span>
        </div>
      </div>

      {/* Tags Section - moved outside the flex container */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Tag className="w-4 h-4 text-gray-400" />
          <span className="text-sm font-medium text-gray-400">Tags</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag, index) => (
            <span
              key={index}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${getTagColor(
                tag
              )}`}
            >
              {getTagIcon(tag)}
              {tag.replace("-", " ")}
            </span>
          ))}
        </div>
      </div>

      {/* Description */}
      <section className="mb-8">
        <div className="prose prose-invert max-w-none">
          {problem.description.split("\n").map((line, index) => (
            <p key={index} className="text-gray-300 leading-relaxed mb-3">
              {line}
            </p>
          ))}
        </div>
      </section>

      {/* Examples */}
      {problem.visibleTestCase && problem.visibleTestCase.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-white mb-4">Examples</h2>
          <div className="space-y-4">
            {problem.visibleTestCase.map((testCase, index) => (
              <div
                key={index}
                className="bg-gray-800 rounded-lg p-4 border border-gray-700"
              >
                <div className="mb-3">
                  <strong className="text-white font-medium">
                    Example {index + 1}:
                  </strong>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="text-gray-400 text-sm mb-2 font-medium">
                      Input:
                    </div>
                    <pre className="text-gray-200 bg-gray-900 p-3 rounded border border-gray-700 text-sm font-mono overflow-x-auto">
                      {testCase.input}
                    </pre>
                  </div>
                  <div>
                    <div className="text-gray-400 text-sm mb-2 font-medium">
                      Output:
                    </div>
                    <pre className="text-gray-200 bg-gray-900 p-3 rounded border border-gray-700 text-sm font-mono overflow-x-auto">
                      {testCase.output}
                    </pre>
                  </div>
                  {testCase.explanation && (
                    <div>
                      <div className="text-gray-400 text-sm mb-2 font-medium">
                        Explanation:
                      </div>
                      <p className="text-gray-300 text-sm">
                        {testCase.explanation}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Constraints */}
      <section>
        <h2 className="text-lg font-semibold text-white mb-4">Constraints</h2>
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <ul className="text-gray-300 space-y-2 list-disc list-inside text-sm">
            <li>Your solution will be tested on multiple test cases</li>
            <li>Time and space complexity matters</li>
            <li>Make sure to handle edge cases</li>
            <li>Follow the specified input/output format</li>
          </ul>
        </div>
      </section>
    </>
  );
};

export default DescriptionContent;
