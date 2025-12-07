import { Terminal, PlaySquare, Monitor, Code, TestTube2 } from "lucide-react";

const ConsoleHeader = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { 
      id: "console", 
      label: "Console", 
      icon: Terminal 
    },
    { 
      id: "testcase", 
      label: "Test Cases", 
      icon: TestTube2 
    }
  ];

  return (
    <div className="bg-gray-800 border-b border-gray-700 px-4 py-0.5">
      <div className="flex items-center justify-between">
        <div className="flex space-x-1">
          {tabs.map((tab) => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? "text-white border-b-2 border-blue-500 bg-gray-750"
                    : "text-gray-400 hover:text-gray-300 hover:bg-gray-700"
                }`}
              >
                <IconComponent className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2 text-gray-400 text-sm bg-gray-750 px-3 py-1 rounded-lg">
          <Monitor className="w-4 h-4" />
          <span>Output Panel</span>
        </div>
      </div>
    </div>
  );
};

export default ConsoleHeader;