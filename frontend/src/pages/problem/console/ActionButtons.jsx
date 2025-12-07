import {
  Play,
  Send,
  Loader2,
  Zap,
  Shield,
} from "lucide-react";

const ActionButtons = ({
  onRunTest,
  onSubmit,
  isRunning,
  isSubmitting,
  hasPremium = false,
}) => {
  return (
    <div className="bg-gray-800 px-4">
      <div className="flex items-center  gap-5">
        {/* Run Code Button */}
        <button
          onClick={onRunTest}
          disabled={isRunning}
          className="flex items-center gap-2 disabled:cursor-not-allowed text-gray-100 text-sm bg-gray-750 px-3 py-2 rounded-lg border border-gray-600 hover:shadow-green-500/25"
        >
          {isRunning ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Running...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 text-green-500" />
              <span>Run Code</span>
            </>
          )}
        </button>

        {/* Submit Button with Premium Badge */}
        <div className="flex items-center gap-3">
          {hasPremium && (
            <div className="flex items-center gap-1 bg-yellow-500/20 text-yellow-300 px-3 py-1 rounded-full text-sm border border-yellow-500/30">
              <Zap className="w-3 h-3" />
              <span>Premium</span>
            </div>
          )}
          <button
            onClick={onSubmit}
            disabled={isSubmitting}
            className="flex items-center gap-2 disabled:cursor-not-allowed text-gray-100 text-sm bg-gray-750 px-4 py-2 rounded-lg border border-gray-600 hover:shadow-green-500/25"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4 text-blue-500" />
                <span>Submit</span>
                {hasPremium && <Shield className="w-3 h-3 text-green-300" />}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ActionButtons;
