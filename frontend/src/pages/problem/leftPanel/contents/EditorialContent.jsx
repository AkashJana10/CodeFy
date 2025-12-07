import { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import axiosClient from "../../../../utils/axiosClient";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  RefreshCw,
  Crown,
  Lock,
} from "lucide-react";
import {
  checkSubscription,
  setSubscriptionStatus,
} from "../../../../slicer/paymentSlice";
import PaymentPage from "../../../payment/PaymentPage";

const EditorialContent = ({ problemId }) => {
  const [videoData, setVideoData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [videoError, setVideoError] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);

  const videoRef = useRef(null);
  const controlsTimeoutRef = useRef(null);

  const dispatch = useDispatch();
  const { subscription, loading: subscriptionLoading } = useSelector(
    (state) => state.payment
  ); 

  const isSubscribed = subscription?.isActive;

  useEffect(() => {
    dispatch(checkSubscription());
  }, [dispatch]);

  useEffect(() => {
    // Only load video if user is subscribed
    setShouldLoadVideo(isSubscribed);
  }, [isSubscribed]);

  useEffect(() => {
    const fetchVideo = async () => {
      try {
        setLoading(true);
        setError(null);
        setVideoError(null);

        const res = await axiosClient.get(`/video/show/${problemId}`);

        if (res.data.success && res.data.video) {
          setVideoData(res.data.video);
        } else {
          setVideoData(null);
        }
      } catch (err) {
        console.error("Error fetching video:", err);
        setError("Failed to load video content");
        setVideoData(null);
      } finally {
        setLoading(false);
      }
    };

    if (problemId) {
      fetchVideo();
    } else {
      setLoading(false);
    }
  }, [problemId]);

  const handlePaymentSuccess = async () => {
    try {
      // Optimistically update the subscription status immediately
      dispatch(setSubscriptionStatus(true));

      // Then check the actual subscription status from server
      await dispatch(checkSubscription());
      setShowPaymentModal(false);
      setShouldLoadVideo(true);
    } catch (error) {
      console.error("Failed to refresh subscription:", error);
      setShowPaymentModal(false);
    }
  };

  const handleVideoError = (e) => {
    console.error("Video playback error:", e);
    setVideoError(
      "Video file not found or corrupted. The video may have been deleted from storage."
    );
    setIsPlaying(false);
  };

  const handleVideoLoad = () => {
    setVideoError(null);
  };

  const retryVideoLoad = () => {
    if (videoRef.current) {
      setVideoError(null);
      videoRef.current.load();
    }
  };

  const togglePlayPause = () => {
    // Check subscription for video playback
    if (!isSubscribed) {
      setShowPaymentModal(true);
      return;
    }

    if (videoRef.current && !videoError) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch((err) => {
          console.error("Play failed:", err);
          setVideoError("Failed to play video. The file may be corrupted.");
        });
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      setVolume(newVolume);
      setIsMuted(newVolume === 0);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      setDuration(videoRef.current.duration || 0);
    }
  };

  const handleProgressClick = (e) => {
    // Check subscription
    if (!isSubscribed) {
      setShowPaymentModal(true);
      return;
    }

    if (videoRef.current && duration > 0 && !videoError) {
      const rect = e.currentTarget.getBoundingClientRect();
      const percent = (e.clientX - rect.left) / rect.width;
      const newTime = percent * duration;
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleFullscreen = () => {
    if (videoRef.current && !videoError) {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen();
      }
    }
  };

  const formatTime = (time) => {
    if (!time || isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const showControlsTemporarily = () => {
    setShowControls(true);
    clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying && !videoError) {
        setShowControls(false);
      }
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, []);

  // Reset video state when subscription changes
  useEffect(() => {
    if (!isSubscribed) {
      setIsPlaying(false);
      setCurrentTime(0);
      setShouldLoadVideo(false);
    }
  }, [isSubscribed]);

  if (loading || subscriptionLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white p-6">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-gray-800 rounded w-64 mb-8"></div>
            <div className="bg-gray-800 rounded-2xl p-8 border border-gray-700">
              <div className="h-6 bg-gray-700 rounded w-48 mb-6"></div>
              <div className="aspect-video bg-gray-700 rounded-xl mb-6"></div>
              <div className="space-y-3">
                <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                <div className="h-4 bg-gray-700 rounded w-1/2"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-3 mb-2">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              Editorial
            </h1>
            {isSubscribed && (
              <span className="bg-gradient-to-r from-purple-500 to-blue-500 text-xs px-3 py-1 rounded-full font-medium flex items-center gap-1">
                <Crown className="w-3 h-3" />
                PRO
              </span>
            )}
          </div>
          <p className="text-gray-400">
            Step-by-step solutions and explanations
          </p>
        </div>

        {/* Subscription Banner for non-subscribers */}
        {!isSubscribed && (
          <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/20 rounded-2xl p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl">
                  <Crown className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Unlock Video Solutions
                  </h3>
                  <p className="text-gray-300">
                    Get access to premium video explanations and step-by-step
                    solutions
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowPaymentModal(true)}
                className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold py-2 px-6 rounded-xl transition-all duration-200 hover:scale-105 flex items-center gap-2"
              >
                <Crown className="w-4 h-4" />
                Upgrade to Pro
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 backdrop-blur-sm">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm">!</span>
              </div>
              <p className="text-red-300">{error}</p>
            </div>
          </div>
        )}

        {/* Video Section */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">Video Explanation</h2>
            {videoData && (
              <span
                className={`px-4 py-2 rounded-full text-sm font-medium ${
                  videoError
                    ? "bg-red-500/20 text-red-300 border border-red-500/30"
                    : !isSubscribed
                    ? "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30"
                    : "bg-green-500/20 text-green-300 border border-green-500/30"
                }`}
              >
                {videoError
                  ? "Video Unavailable"
                  : !isSubscribed
                  ? "Premium Feature"
                  : "Video Available"}
              </span>
            )}
          </div>

          <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700/50 overflow-hidden shadow-2xl">
            {videoData && videoData.secureUrl ? (
              <>
                {/* Video Player Container */}
                <div
                  className="relative aspect-video bg-black group cursor-pointer"
                  onMouseMove={showControlsTemporarily}
                  onMouseLeave={() => {
                    if (isPlaying && !videoError) {
                      controlsTimeoutRef.current = setTimeout(() => {
                        setShowControls(false);
                      }, 1000);
                    }
                  }}
                >
                  {/* Premium Overlay for non-subscribers */}
                  {!isSubscribed && (
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-900/90 to-black/90 z-10 flex items-center justify-center flex-col p-8 text-center">
                      <div className="w-24 h-24 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-full flex items-center justify-center mb-6 border border-purple-500/30">
                        <Lock className="w-12 h-12 text-purple-400" />
                      </div>
                      <h3 className="text-2xl font-bold text-white mb-3">
                        Premium Video Solution
                      </h3>
                      <p className="text-gray-300 mb-6 max-w-md text-lg">
                        Unlock this detailed video explanation and step-by-step
                        solution by upgrading to Pro.
                      </p>
                      <div className="flex space-x-4">
                        <button
                          onClick={() => setShowPaymentModal(true)}
                          className="px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white rounded-xl font-medium flex items-center space-x-2 transition-all duration-200 hover:scale-105"
                        >
                          <Crown className="w-5 h-5" />
                          <span>Upgrade to Pro</span>
                        </button>
                        <div className="px-6 py-3 bg-gray-700/50 text-gray-300 rounded-xl font-medium border border-gray-600/50">
                          <span>₹299/month</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Video Element - Only render when shouldLoadVideo is true */}
                  {shouldLoadVideo && (
                    <video
                      ref={videoRef}
                      className="w-full h-full object-cover"
                      poster={videoData.thumbnailUrl}
                      preload="metadata"
                      onTimeUpdate={handleTimeUpdate}
                      onLoadedMetadata={handleTimeUpdate}
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                      onEnded={() => setIsPlaying(false)}
                      onClick={togglePlayPause}
                      onError={handleVideoError}
                      onLoadedData={handleVideoLoad}
                    >
                      <source
                        src={videoData.secureUrl}
                        type="video/mp4"
                      />
                      Your browser does not support the video tag.
                    </video>
                  )}

                  {/* Video Error Overlay */}
                  {videoError && isSubscribed && (
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black flex items-center justify-center flex-col p-8 text-center">
                      <div className="w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center mb-6">
                        <svg
                          className="w-12 h-12 text-red-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
                          />
                        </svg>
                      </div>
                      <h3 className="text-2xl font-bold text-white mb-3">
                        Video Unavailable
                      </h3>
                      <p className="text-gray-300 mb-6 max-w-md text-lg">
                        {videoError}
                      </p>
                      <div className="flex space-x-4">
                        <button
                          onClick={retryVideoLoad}
                          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium flex items-center space-x-2 transition-all duration-200 hover:scale-105"
                        >
                          <RefreshCw className="w-5 h-5" />
                          <span>Try Again</span>
                        </button>
                        <a
                          href={videoData.secureUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-medium transition-all duration-200 hover:scale-105"
                        >
                          Open Direct Link
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Custom Controls Overlay - Only show when subscribed */}
                  {!videoError && isSubscribed && shouldLoadVideo && (
                    <div
                      className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-6 transition-all duration-300 ${
                        showControls
                          ? "opacity-100 translate-y-0"
                          : "opacity-0 translate-y-4"
                      }`}
                    >
                      {/* Progress Bar */}
                      <div
                        className="w-full h-2 bg-gray-600/80 rounded-full mb-4 cursor-pointer group/progress hover:h-3 transition-all duration-200"
                        onClick={handleProgressClick}
                      >
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full relative transition-all duration-200"
                          style={{
                            width: `${(currentTime / duration) * 100}%`,
                          }}
                        >
                          <div className="w-4 h-4 bg-white rounded-full absolute right-0 top-1/2 transform -translate-y-1/2 shadow-lg opacity-0 group-hover/progress:opacity-100 transition-opacity duration-200"></div>
                        </div>
                      </div>

                      {/* Control Buttons */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-6">
                          {/* Play/Pause Button */}
                          <button
                            onClick={togglePlayPause}
                            className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-all duration-200 hover:scale-110 backdrop-blur-sm"
                          >
                            {isPlaying ? (
                              <Pause className="w-6 h-6 text-white" />
                            ) : (
                              <Play className="w-6 h-6 text-white" />
                            )}
                          </button>

                          {/* Volume Controls */}
                          <div className="flex items-center space-x-3">
                            <button
                              onClick={toggleMute}
                              className="p-2 hover:bg-white/10 rounded-lg transition-colors duration-200"
                            >
                              {isMuted || volume === 0 ? (
                                <VolumeX className="w-5 h-5 text-gray-300" />
                              ) : (
                                <Volume2 className="w-5 h-5 text-gray-300" />
                              )}
                            </button>
                            <input
                              type="range"
                              min="0"
                              max="1"
                              step="0.1"
                              value={volume}
                              onChange={handleVolumeChange}
                              className="w-24 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
                            />
                          </div>

                          {/* Time Display */}
                          <div className="text-white font-mono text-sm bg-black/30 px-3 py-1 rounded-lg">
                            {formatTime(currentTime)} / {formatTime(duration)}
                          </div>
                        </div>

                        {/* Fullscreen Button */}
                        <button
                          onClick={handleFullscreen}
                          className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-all duration-200 hover:scale-110 backdrop-blur-sm"
                        >
                          <Maximize className="w-5 h-5 text-white" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Play/Pause Center Button - Only show when subscribed and video is paused */}
                  {!isPlaying && !videoError && isSubscribed && shouldLoadVideo && (
                    <button
                      onClick={togglePlayPause}
                      className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-all duration-300"
                    >
                      <div className="w-28 h-28 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-full flex items-center justify-center backdrop-blur-md border border-white/10 shadow-2xl transform group-hover:scale-110 transition-all duration-300">
                        <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm">
                          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg">
                            <Play className="w-8 h-8 text-gray-800 ml-1" />
                          </div>
                        </div>
                      </div>
                    </button>
                  )}
                </div>

                {/* Video Info */}
                <div className="p-8">
                  <div className="flex items-start justify-between mb-4">
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold text-white">
                        Video Solution
                        {!isSubscribed && (
                          <span className="ml-3 text-sm bg-yellow-500/20 text-yellow-300 px-2 py-1 rounded-full">
                            Premium
                          </span>
                        )}
                      </h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-400">
                        <span>
                          Duration: {Math.round(videoData.duration / 60)}:
                          {(videoData.duration % 60)
                            .toFixed(0)
                            .padStart(2, "0")}
                        </span>
                        <span>•</span>
                        <span>MP4 Format</span>
                        {!isSubscribed && (
                          <>
                            <span>•</span>
                            <span className="text-yellow-400 flex items-center gap-1">
                              <Lock className="w-3 h-3" />
                              Subscribe to unlock
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-300 text-lg leading-relaxed">
                    {isSubscribed
                      ? "Watch a comprehensive step-by-step solution that breaks down the problem and explains the optimal approach."
                      : "Upgrade to Pro to access this detailed video explanation and step-by-step solution."}
                  </p>
                </div>
              </>
            ) : (
              /* No Video Available State */
              <div className="text-center py-16 px-8">
                <div className="w-32 h-32 bg-gray-700/50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg
                    className="w-16 h-16 text-gray-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-400 mb-3">
                  No Video Available
                </h3>
                <p className="text-gray-500 text-lg max-w-md mx-auto">
                  We're working on creating video solutions for this problem.
                  Check back soon!
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Additional Editorial Sections */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 shadow-xl">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-3">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Approach & Strategy</span>
            </h2>
            <div className="space-y-4 text-gray-300">
              <p>
                Detailed approach explanation coming soon. Our team is working
                on comprehensive solutions.
              </p>
              <div className="bg-gray-700/30 rounded-xl p-4 border border-gray-600/30">
                <p className="text-sm text-gray-400">
                  Stay tuned for step-by-step breakdowns and strategic insights.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 shadow-xl">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Complexity Analysis</span>
            </h2>
            <div className="space-y-4 text-gray-300">
              <p>Time and space complexity analysis will be available soon.</p>
              <div className="bg-gray-700/30 rounded-xl p-4 border border-gray-600/30">
                <p className="text-sm text-gray-400">
                  We'll provide detailed analysis of algorithm efficiency and
                  optimization techniques.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Payment Modal */}
      <PaymentPage
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onSuccess={handlePaymentSuccess}
      />
    </div>
  );
};

export default EditorialContent;