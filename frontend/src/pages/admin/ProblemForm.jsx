import { useState, useEffect } from "react";

const ProblemForm = ({ problem, onSubmit, onCancel, allTags }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    difficulty: "easy",
    tags: ["array"],
    visibleTestCase: [{ input: "", output: "", explanation: "" }],
    hiddenTestCase: [{ input: "", output: "" }],
    startCode: [{ language: "javascript", initialCode: "" }],
    refrenceSolution: [{ language: "javascript", completeCode: "" }],
  });

  const [submitting, setSubmitting] = useState(false);

  const availableTags = allTags || [
    "array",
    "math",
    "string",
    "linkedList",
    "stack",
    "queue",
    "dp",
    "graph",
    "tree",
    "map",
    "heap",
    "trie",
    "segmentTree",
    "bitMagic",
    "hash-table",
    "two-pointers",
    "binary-search",
    "sorting",
    "recursion",
    "backtracking",
    "sliding-window",
  ];

  useEffect(() => {
    if (problem) {
      setFormData({
        title: problem.title || "",
        description: problem.description || "",
        difficulty: problem.difficulty || "easy",
        tags: Array.isArray(problem.tags)
          ? problem.tags
          : [problem.tags || "array"], // Handle both array and string
        visibleTestCase:
          problem.visibleTestCase?.length > 0
            ? problem.visibleTestCase
            : [{ input: "", output: "", explanation: "" }],
        hiddenTestCase:
          problem.hiddenTestCase?.length > 0
            ? problem.hiddenTestCase
            : [{ input: "", output: "" }],
        startCode:
          problem.startCode?.length > 0
            ? problem.startCode
            : [{ language: "javascript", initialCode: "" }],
        refrenceSolution:
          problem.refrenceSolution?.length > 0
            ? problem.refrenceSolution
            : [{ language: "javascript", completeCode: "" }],
      });
    }
  }, [problem]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleTagsChange = (tag, isChecked) => {
    setFormData((prev) => {
      if (isChecked) {
        // Add tag if not already present
        return { ...prev, tags: [...prev.tags, tag] };
      } else {
        // Remove tag, but ensure at least one tag remains
        const newTags = prev.tags.filter((t) => t !== tag);
        return { ...prev, tags: newTags.length > 0 ? newTags : [prev.tags[0]] };
      }
    });
  };

  const handleTestCaseChange = (type, index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [type]: prev[type].map((testCase, i) =>
        i === index ? { ...testCase, [field]: value } : testCase
      ),
    }));
  };

  const addTestCase = (type) => {
    const newTestCase =
      type === "visibleTestCase"
        ? { input: "", output: "", explanation: "" }
        : { input: "", output: "" };

    setFormData((prev) => ({
      ...prev,
      [type]: [...prev[type], newTestCase],
    }));
  };

  const removeTestCase = (type, index) => {
    if (formData[type].length > 1) {
      setFormData((prev) => ({
        ...prev,
        [type]: prev[type].filter((_, i) => i !== index),
      }));
    }
  };

  const handleCodeChange = (type, index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [type]: prev[type].map((code, i) =>
        i === index ? { ...code, [field]: value } : code
      ),
    }));
  };

  const addCodeBlock = (type) => {
    const newCodeBlock = {
      language: "javascript",
      [type === "startCode" ? "initialCode" : "completeCode"]: "",
    };

    setFormData((prev) => ({
      ...prev,
      [type]: [...prev[type], newCodeBlock],
    }));
  };

  const removeCodeBlock = (type, index) => {
    if (formData[type].length > 1) {
      setFormData((prev) => ({
        ...prev,
        [type]: prev[type].filter((_, i) => i !== index),
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const validatedData = {
        ...formData,
        tags: formData.tags,
      };
      await onSubmit(validatedData);
      if (!problem) {
        setFormData({
          title: "",
          description: "",
          difficulty: "easy",
          tags: ["array"],
          visibleTestCase: [{ input: "", output: "", explanation: "" }],
          hiddenTestCase: [{ input: "", output: "" }],
          startCode: [{ language: "javascript", initialCode: "" }],
          refrenceSolution: [{ language: "javascript", completeCode: "" }],
        });
      }
    } catch (error) {
      console.error("Form submission error:", error);
    } finally {
      setSubmitting(false);
    }
  };
  
  const difficultyOptions = [
    { value: "easy", label: "Easy" },
    { value: "medium", label: "Medium" },
    { value: "hard", label: "Hard" },
  ];

  const programmingLanguages = [
    { value: "javascript", label: "JavaScript" },
    { value: "python", label: "Python" },
    { value: "java", label: "Java" },
    { value: "c++", label: "C++" },
  ];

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black pt-20">
      <div className="container mx-auto px-4 py-8">
        <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-6">
            {problem ? "Edit Problem" : "Create New Problem"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Information */}
            <div className="bg-gray-750 rounded-xl border border-gray-600 p-6">
              <h3 className="text-xl font-bold text-white mb-4">
                Basic Information
              </h3>
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleChange("title", e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-orange-500"
                    placeholder="Enter problem title"
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Description *
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      handleChange("description", e.target.value)
                    }
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-orange-500 h-32"
                    placeholder="Describe the problem in detail..."
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-gray-300 text-sm font-medium mb-2">
                      Difficulty *
                    </label>
                    <select
                      value={formData.difficulty}
                      onChange={(e) =>
                        handleChange("difficulty", e.target.value)
                      }
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-orange-500"
                    >
                      {difficultyOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-300 text-sm font-medium mb-2">
                      Tags * (Select one or more)
                    </label>
                    <div className="bg-gray-700 border border-gray-600 rounded-lg p-4 max-h-48 overflow-y-auto">
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {availableTags.map((tag) => (
                          <label
                            key={tag}
                            className="flex items-center space-x-2 cursor-pointer p-2 rounded hover:bg-gray-600 transition-colors"
                          >
                            <input
                              type="checkbox"
                              checked={formData.tags.includes(tag)}
                              onChange={(e) =>
                                handleTagsChange(tag, e.target.checked)
                              }
                              className="rounded border-gray-500 bg-gray-600 text-orange-500 focus:ring-orange-500"
                            />
                            <span
                              className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium border ${getTagColor(
                                tag
                              )}`}
                            >
                              {tag.replace("-", " ")}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div className="mt-3">
                      <p className="text-sm text-gray-400">
                        Selected:{" "}
                        {formData.tags
                          .map((tag) => tag.replace("-", " "))
                          .join(", ")}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formData.tags.length} tag
                        {formData.tags.length !== 1 ? "s" : ""} selected
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Visible Test Cases */}
            <div className="bg-gray-750 rounded-xl border border-gray-600 p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-white">
                  Visible Test Cases
                </h3>
                <button
                  type="button"
                  onClick={() => addTestCase("visibleTestCase")}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Add Test Case
                </button>
              </div>
              <div className="space-y-6">
                {formData.visibleTestCase.map((testCase, index) => (
                  <div
                    key={index}
                    className="border border-gray-600 rounded-lg p-6 bg-gray-700"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="font-semibold text-white text-lg">
                        Test Case {index + 1}
                      </h4>
                      <button
                        type="button"
                        onClick={() => removeTestCase("visibleTestCase", index)}
                        className="text-red-400 hover:text-red-300 disabled:text-gray-500"
                        disabled={formData.visibleTestCase.length <= 1}
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">
                          Input *
                        </label>
                        <textarea
                          value={testCase.input}
                          onChange={(e) =>
                            handleTestCaseChange(
                              "visibleTestCase",
                              index,
                              "input",
                              e.target.value
                            )
                          }
                          className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white font-mono focus:outline-none focus:border-orange-500"
                          placeholder='e.g., "5 10" or "[1,2,3]"'
                          required
                          rows={2}
                        />
                      </div>
                      <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">
                          Expected Output *
                        </label>
                        <textarea
                          value={testCase.output}
                          onChange={(e) =>
                            handleTestCaseChange(
                              "visibleTestCase",
                              index,
                              "output",
                              e.target.value
                            )
                          }
                          className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white font-mono focus:outline-none focus:border-orange-500"
                          placeholder='e.g., "10 5" or "6"'
                          required
                          rows={2}
                        />
                      </div>
                      <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">
                          Explanation *
                        </label>
                        <textarea
                          value={testCase.explanation}
                          onChange={(e) =>
                            handleTestCaseChange(
                              "visibleTestCase",
                              index,
                              "explanation",
                              e.target.value
                            )
                          }
                          className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-orange-500"
                          placeholder="Explain why this input produces this output..."
                          required
                          rows={2}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hidden Test Cases */}
            <div className="bg-gray-750 rounded-xl border border-gray-600 p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-white">
                  Hidden Test Cases
                </h3>
                <button
                  type="button"
                  onClick={() => addTestCase("hiddenTestCase")}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Add Test Case
                </button>
              </div>
              <div className="space-y-6">
                {formData.hiddenTestCase.map((testCase, index) => (
                  <div
                    key={index}
                    className="border border-gray-600 rounded-lg p-6 bg-gray-700"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="font-semibold text-white text-lg">
                        Hidden Test Case {index + 1}
                      </h4>
                      <button
                        type="button"
                        onClick={() => removeTestCase("hiddenTestCase", index)}
                        className="text-red-400 hover:text-red-300 disabled:text-gray-500"
                        disabled={formData.hiddenTestCase.length <= 1}
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">
                          Input *
                        </label>
                        <textarea
                          value={testCase.input}
                          onChange={(e) =>
                            handleTestCaseChange(
                              "hiddenTestCase",
                              index,
                              "input",
                              e.target.value
                            )
                          }
                          className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white font-mono focus:outline-none focus:border-orange-500"
                          required
                          rows={3}
                        />
                      </div>
                      <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">
                          Expected Output *
                        </label>
                        <textarea
                          value={testCase.output}
                          onChange={(e) =>
                            handleTestCaseChange(
                              "hiddenTestCase",
                              index,
                              "output",
                              e.target.value
                            )
                          }
                          className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white font-mono focus:outline-none focus:border-orange-500"
                          required
                          rows={3}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Starter Code */}
            <div className="bg-gray-750 rounded-xl border border-gray-600 p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-white">Starter Code</h3>
                <button
                  type="button"
                  onClick={() => addCodeBlock("startCode")}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Add Language
                </button>
              </div>
              <div className="space-y-6">
                {formData.startCode.map((code, index) => (
                  <div
                    key={index}
                    className="border border-gray-600 rounded-lg p-6 bg-gray-700"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-48">
                        <label className="block text-gray-300 text-sm font-medium mb-2">
                          Language *
                        </label>
                        <select
                          value={code.language}
                          onChange={(e) =>
                            handleCodeChange(
                              "startCode",
                              index,
                              "language",
                              e.target.value
                            )
                          }
                          className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-orange-500"
                        >
                          {programmingLanguages.map((lang) => (
                            <option key={lang.value} value={lang.value}>
                              {lang.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCodeBlock("startCode", index)}
                        className="text-red-400 hover:text-red-300 disabled:text-gray-500"
                        disabled={formData.startCode.length <= 1}
                      >
                        Remove
                      </button>
                    </div>
                    <div>
                      <label className="block text-gray-300 text-sm font-medium mb-2">
                        Initial Code Template *
                      </label>
                      <textarea
                        value={code.initialCode}
                        onChange={(e) =>
                          handleCodeChange(
                            "startCode",
                            index,
                            "initialCode",
                            e.target.value
                          )
                        }
                        className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white font-mono text-sm focus:outline-none focus:border-orange-500"
                        placeholder={`Write ${code.language} starter code here...`}
                        required
                        rows={8}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Reference Solution */}
            <div className="bg-gray-750 rounded-xl border border-gray-600 p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-white">
                  Reference Solution
                </h3>
                <button
                  type="button"
                  onClick={() => addCodeBlock("refrenceSolution")}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Add Language
                </button>
              </div>
              <div className="space-y-6">
                {formData.refrenceSolution.map((code, index) => (
                  <div
                    key={index}
                    className="border border-gray-600 rounded-lg p-6 bg-gray-700"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-48">
                        <label className="block text-gray-300 text-sm font-medium mb-2">
                          Language *
                        </label>
                        <select
                          value={code.language}
                          onChange={(e) =>
                            handleCodeChange(
                              "refrenceSolution",
                              index,
                              "language",
                              e.target.value
                            )
                          }
                          className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-orange-500"
                        >
                          {programmingLanguages.map((lang) => (
                            <option key={lang.value} value={lang.value}>
                              {lang.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          removeCodeBlock("refrenceSolution", index)
                        }
                        className="text-red-400 hover:text-red-300 disabled:text-gray-500"
                        disabled={formData.refrenceSolution.length <= 1}
                      >
                        Remove
                      </button>
                    </div>
                    <div>
                      <label className="block text-gray-300 text-sm font-medium mb-2">
                        Complete Solution *
                      </label>
                      <textarea
                        value={code.completeCode}
                        onChange={(e) =>
                          handleCodeChange(
                            "refrenceSolution",
                            index,
                            "completeCode",
                            e.target.value
                          )
                        }
                        className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white font-mono text-sm focus:outline-none focus:border-orange-500"
                        placeholder={`Write ${code.language} solution here...`}
                        required
                        rows={10}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-600">
              <button
                type="button"
                onClick={onCancel}
                className="px-6 py-3 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors disabled:opacity-50"
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    {problem ? "Updating..." : "Creating..."}
                  </>
                ) : problem ? (
                  "Update Problem"
                ) : (
                  "Create Problem"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProblemForm;
