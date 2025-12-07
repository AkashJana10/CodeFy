import { FileText, Lightbulb, Cpu, History, MessageSquare } from "lucide-react";

const TabNavigation = ({ leftPanelTab, setLeftPanelTab }) => {
  const tabs = [
    { 
      id: 'description', 
      label: 'Description', 
      icon: FileText 
    },
    { 
      id: 'editorial', 
      label: 'Editorial', 
      icon: Lightbulb,
      badge: 'New' 
    },
    { 
      id: 'solutions', 
      label: 'Solutions', 
      icon: Cpu 
    },
    { 
      id: 'submissions', 
      label: 'Submissions', 
      icon: History 
    },
    // { 
    //   id: 'chartai', 
    //   label: 'ChartAi', 
    //   icon: MessageSquare 
    // }
  ];

  return (
    <div className="bg-gray-800 border-b border-gray-700 p-2 flex space-x-1">
      {tabs.map((tab) => {
        const IconComponent = tab.icon;
        return (
          <button
            key={tab.id}
            onClick={() => setLeftPanelTab(tab.id)}
            className={`relative flex items-center gap-2 px-4 py-2.5 font-medium transition-all duration-200 rounded-lg ${
              leftPanelTab === tab.id
                ? "text-blue-400 bg-blue-500/10 border-b-2 border-blue-500"
                : "text-gray-400 hover:text-white hover:bg-gray-700"
            }`}
          >
            <IconComponent className="w-4 h-4" />
            <span className="text-sm">{tab.label}</span>
            {tab.badge && (
              <span className="ml-1 px-2 py-1 text-xs bg-green-500 text-white rounded-full">
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default TabNavigation;