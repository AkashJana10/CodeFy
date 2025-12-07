const LoadingSpinner = ({ message = "Loading..." }) => {
  return (
    <div className="min-h-screen bg-black">
      <div className="pt-20 flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-white text-lg">{message}</p>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;
