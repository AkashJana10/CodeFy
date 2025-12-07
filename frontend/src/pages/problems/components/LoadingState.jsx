// components/LoadingState.js
const LoadingState = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black">
      <div className="pt-20 flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-white text-lg font-medium">Loading CodeFy...</p>
        </div>
      </div>
    </div>
  );
};

export default LoadingState;