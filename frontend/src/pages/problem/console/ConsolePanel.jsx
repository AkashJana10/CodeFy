import ConsoleHeader from './ConsoleHeader';
import ConsoleContent from './ConsoleContent';
import { GripHorizontal } from 'lucide-react';

const ConsolePanel = ({
  consoleHeight,
  activeTab,
  setActiveTab,
  customTestCase,
  setCustomTestCase,
  consoleOutput,
  submissionResult,
  getStatusColor,
  problem,
  onResizeStart 
}) => {
  return (
    <div
      className="bg-gray-900 border-t border-gray-800 flex flex-col relative group"
      style={{ height: `${consoleHeight}%`, minHeight: "120px" }}
    >
      {/* Resize Handle */}
      {onResizeStart && (
        <div
          className="absolute top-0 left-0 right-0 h-2 cursor-row-resize flex items-center justify-center group-hover:bg-gray-700 transition-colors z-20"
          onMouseDown={onResizeStart}
        >
          <GripHorizontal className="w-4 h-4 text-gray-500" />
        </div>
      )}

      <ConsoleHeader activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <ConsoleContent
        activeTab={activeTab}
        customTestCase={customTestCase}
        setCustomTestCase={setCustomTestCase}
        consoleOutput={consoleOutput}
        submissionResult={submissionResult}
        getStatusColor={getStatusColor}
        problem={problem}
      />
      <div className='bg-gray-800 border-t border-gray-700 px-4 py-2'>
      </div>
    </div>
  );
};

export default ConsolePanel;