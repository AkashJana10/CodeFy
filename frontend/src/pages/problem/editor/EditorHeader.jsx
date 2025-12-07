import { Settings, Play, Code, Keyboard, Monitor } from "lucide-react";
import ActionButtons from "../console/ActionButtons";

const EditorHeader = ({
  language,
  onLanguageChange,
  onRunTest,
  onSubmit,
  isRunning,
  isSubmitting,
}) => {
  const languageOptions = {
    javascript: "JavaScript",
    "c++": "C++",
    java: "Java",
    python: "Python",
  };

  return (
    <div className="bg-gray-800 border-b border-gray-700 p-2.5">
      <div className="flex items-center  justify-between">
        <div className="flex items-center space-x-6">
          {/* Language Selector with Icon */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-gray-300">
              <Code className="w-4 h-4" />
              <span className="text-sm font-medium">Code:</span>
            </div>
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value)}
              className=" border border-gray-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all min-w-[120px]"
            >
              {Object.entries(languageOptions).map(([value, label]) => (
                <option key={value} value={value} className="bg-gray-800">
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Run Instructions */}
          <ActionButtons
            onRunTest={onRunTest}
            onSubmit={onSubmit}
            isRunning={isRunning}
            isSubmitting={isSubmitting}
          />
        </div>

        {/* Settings Button */}
        <button
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors px-3 py-2 hover:bg-gray-700 rounded-lg text-sm"
          title="Editor Settings"
        >
          <Settings className="w-4 h-4" />
          <span className="hidden sm:inline">Settings</span>
        </button>
      </div>
    </div>
  );
};

export default EditorHeader;
