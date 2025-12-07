// components/ErrorState.js
import { AlertCircle, RefreshCw } from "lucide-react";

const ErrorState = ({ error, onRetry }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black">
      <div className="pt-20 flex items-center justify-center min-h-screen">
        <div className="text-center space-y-6 max-w-md mx-auto px-4">
          <div className="flex justify-center">
            <AlertCircle className="w-16 h-16 text-red-500" />
          </div>
          <p className="text-white text-lg mb-4">{error}</p>
          <button
            onClick={onRetry}
            className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 px-6 py-3 rounded-xl transition-all duration-200 text-white font-medium gap-2 inline-flex items-center shadow-lg hover:shadow-orange-500/25"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
        </div>
      </div>
    </div>
  );
};

export default ErrorState;