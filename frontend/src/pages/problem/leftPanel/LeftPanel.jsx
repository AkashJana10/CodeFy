import { MessageCircle } from "lucide-react";
import TabNavigation from "./TabNavigation";
import ChartAi from "./contents/ChartAi";
import DescriptionContent from "./contents/DescriptionContent";
import EditorialContent from "./contents/EditorialContent";
import SolutionsContent from "./contents/SolutionsContent";
import SubmissionsContent from "./contents/SubmissionsContent";

const LeftPanel = ({ problem, leftPanelTab, setLeftPanelTab, leftWidth }) => {
  const handleCloseChartAi = () => {
    setLeftPanelTab("description");
  };
  const renderContent = () => {
    switch (leftPanelTab) {
      case "description":
        return <DescriptionContent problem={problem} />;
      case "editorial":
        return <EditorialContent problemId={problem._id} />;
      case "solutions":
        return <SolutionsContent solutions={problem.refrenceSolution} />;
      case "submissions":
        return <SubmissionsContent problemId={problem._id} />;
      case "chartai":
        return <ChartAi problem={problem} onClose={handleCloseChartAi} />;
      default:
        return <DescriptionContent problem={problem} />;
    }
  };

  return (
    <div
      className="bg-gray-900 flex flex-col overflow-hidden border-r border-gray-800"
      style={{ width: `${leftWidth}%` }}
    >
      <TabNavigation
        leftPanelTab={leftPanelTab}
        setLeftPanelTab={setLeftPanelTab}
      />
      <div
        className={`flex-1 overflow-y-auto space-y-6 ${
          leftPanelTab === "chartai" ? "px-2 py-0.5" : "p-6"
        }`}
      >
        {renderContent()}
      </div>
      <button
        onClick={() => setLeftPanelTab("chartai")}
        className="absolute bottom-45 right-15 z-10 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full shadow-lg transition-all duration-200 hover:scale-110 hover:shadow-xl"
        title="Get AI Help"
      >
        <MessageCircle className="w-6 h-6" />
      </button>
    </div>
  );
};

export default LeftPanel;
