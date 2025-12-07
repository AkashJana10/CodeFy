
const ErrorState = ({ error, navigate }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
      <div className="text-center">
        <div className="text-red-500 text-4xl mb-4">⚠️</div>
        <p className="text-white text-xl mb-4 font-medium">
          {error || "Problem not found"}
        </p>
        <button
          onClick={() => navigate("/problems")}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-lg transition-all duration-200 font-medium shadow-lg"
        >
          Back to Problems
        </button>
      </div>
    </div>
  );
};

export default ErrorState;