import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { Send, Bot, User, X, Crown, Zap } from "lucide-react";
import axiosClient from "../../../../utils/axiosClient";
import { checkSubscription, setSubscriptionStatus } from "../../../../slicer/paymentSlice";
import PaymentPage from "../../../payment/PaymentPage";

const ChartAi = ({ problem, onClose }) => {
  const [messages, setMessages] = useState([
    {
      role: "model",
      parts: [
        {
          text: `Hello! I'm your AI assistant for problem: "${problem?.title}". I can help you understand the problem, debug your code, or explain concepts. How can I assist you today?`,
        },
      ],
      timestamp: new Date(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [messageCount, setMessageCount] = useState(0);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const messagesEndRef = useRef(null);

  const dispatch = useDispatch();
  const { subscription, loading: subscriptionLoading } = useSelector((state) => state.payment); // Get from Redux payment slice

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    // Check subscription status when component mounts
    dispatch(checkSubscription());
  }, [dispatch]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const FREE_MESSAGE_LIMIT = 3;

  const canSendMessage = () => {
    if (subscription?.isActive) return true; // Use isActive instead of status
    return messageCount < FREE_MESSAGE_LIMIT;
  };

  const getRemainingMessages = () => {
    return FREE_MESSAGE_LIMIT - messageCount;
  };

  const handlePaymentSuccess = async () => {
    try {
      console.log("Payment successful, updating subscription status...");
      
      // Optimistically update the subscription status immediately
      dispatch(setSubscriptionStatus(true));
      
      // Then check the actual subscription status from server
      await dispatch(checkSubscription());
      
      console.log("Subscription status after payment:", subscription);
      setShowPaymentModal(false);
    } catch (error) {
      console.error("Failed to refresh subscription:", error);
      setShowPaymentModal(false);
    }
  };

  const onSubmit = async (data) => {
    if (!data.message.trim()) return;

    // Check if user can send message
    if (!canSendMessage()) {
      setShowPaymentModal(true);
      return;
    }

    const newMessage = {
      role: "user",
      parts: [{ text: data.message.trim() }],
      timestamp: new Date(),
    };

    setMessages((prevMessages) => [...prevMessages, newMessage]);
    if (!subscription?.isActive) { // Use isActive instead of status
      setMessageCount((prev) => prev + 1);
    }
    reset();
    setIsLoading(true);

    try {
      const res = await axiosClient.post("/chart/ai", {
        messages: [...messages, newMessage],
        title: problem?.title,
        description: problem?.description,
        testCases: problem?.visibleTestCase,
        startCode: problem?.startCode,
      });

      if (res.data.success) {
        const aiResponse = {
          role: "model",
          parts: [
            {
              text: res.data.message,
            },
          ],
          timestamp: new Date(),
        };
        setMessages((prevMessages) => [...prevMessages, aiResponse]);
      } else {
        throw new Error(res.data.message || "Failed to get AI response");
      }
    } catch (error) {
      console.error("AI API Error:", error);
      const errorResponse = {
        role: "model",
        parts: [
          {
            text: "Sorry, I'm having trouble responding right now. Please try again later.",
          },
        ],
        timestamp: new Date(),
      };
      setMessages((prevMessages) => [...prevMessages, errorResponse]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(onSubmit)();
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (subscriptionLoading) {
    return (
      <div className="w-full h-full bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-300">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="w-full h-full bg-slate-900 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 p-4 border-b border-slate-700 bg-slate-800">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="flex-shrink-0 p-2 bg-blue-500 rounded-lg">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold text-white truncate">
                AI Coding Assistant
                {subscription?.isActive && ( // Use isActive instead of status
                  <span className="ml-2 bg-gradient-to-r from-purple-500 to-blue-500 text-xs px-2 py-1 rounded-full">
                    PRO
                  </span>
                )}
              </h2>
              <p className="text-slate-300 text-xs truncate">
                Problem: {problem?.title || "Unknown"}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="flex-shrink-0 p-2 rounded-lg hover:bg-slate-700 transition-colors duration-200 ml-auto"
            title="Close AI Assistant"
          >
            <X className="w-5 h-5 text-slate-300 hover:text-white" />
          </button>
        </div>

        {/* Free Tier Message Counter */}
        {!subscription?.isActive && ( // Use isActive instead of status
          <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/5 border-b border-amber-500/25 px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-500/20 rounded-xl">
                    <Crown className="w-4 h-4 text-amber-400" />
                  </div>
                  <div>
                    <p className="text-amber-300 font-semibold text-sm">
                      {getRemainingMessages()} free message
                      {getRemainingMessages() !== 1 ? "s" : ""} remaining
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="w-16 bg-slate-700/60 rounded-full h-1.5">
                        <div
                          className="bg-gradient-to-r from-amber-400 to-orange-400 h-1.5 rounded-full transition-all duration-500 ease-out"
                          style={{
                            width: `${
                              (messageCount / FREE_MESSAGE_LIMIT) * 100
                            }%`,
                          }}
                        />
                      </div>
                      <span className="text-amber-400/80 text-xs">
                        {messageCount}/{FREE_MESSAGE_LIMIT}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowPaymentModal(true)}
                className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-400 hover:to-blue-400 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-all duration-200 hover:shadow-lg hover:shadow-purple-500/25 hover:scale-105"
              >
                Upgrade Now
              </button>
            </div>
          </div>
        )}

        {/* Chat Messages Area */}
        <div className="flex-1 overflow-y-auto bg-slate-800 p-4 space-y-4">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex gap-3 ${
                msg.role === "user" ? "flex-row-reverse" : "flex-row"
              }`}
            >
              {/* Avatar */}
              <div
                className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
                  msg.role === "user" ? "bg-blue-500" : "bg-emerald-500"
                }`}
              >
                {msg.role === "user" ? (
                  <User className="w-3 h-3 text-white" />
                ) : (
                  <Bot className="w-3 h-3 text-white" />
                )}
              </div>

              {/* Message Bubble */}
              <div
                className={`max-w-[80%] rounded-2xl px-3 py-2 ${
                  msg.role === "user"
                    ? "bg-blue-600 text-white rounded-br-none"
                    : "bg-slate-700 text-slate-100 rounded-bl-none"
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">
                  {msg.parts[0].text}
                </p>
                <div
                  className={`text-xs mt-1 ${
                    msg.role === "user" ? "text-blue-200" : "text-slate-400"
                  }`}
                >
                  {formatTime(msg.timestamp)}
                </div>
              </div>
            </div>
          ))}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center bg-emerald-500">
                <Bot className="w-3 h-3 text-white" />
              </div>
              <div className="bg-slate-700 text-slate-100 rounded-2xl rounded-bl-none px-3 py-2">
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                  <div
                    className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0.1s" }}
                  ></div>
                  <div
                    className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  ></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-slate-700 bg-slate-800">
          {!canSendMessage() ? (
            <div className="text-center p-4 bg-slate-700 rounded-lg">
              <Zap className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
              <h3 className="text-white font-semibold mb-2">
                Free Messages Exhausted
              </h3>
              <p className="text-slate-300 text-sm mb-4">
                Upgrade to Pro for unlimited AI assistance and premium features.
              </p>
              <button
                onClick={() => setShowPaymentModal(true)}
                className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold py-2 px-6 rounded-lg transition-all duration-200"
              >
                Upgrade Now
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="flex gap-2">
              <div className="form-control flex-grow">
                <input
                  type="text"
                  placeholder={
                    subscription?.isActive // Use isActive instead of status
                      ? "Ask anything about the problem..."
                      : `Type your message... (${getRemainingMessages()} free left)`
                  }
                  className={`input input-sm p-5 w-full bg-slate-700 border-slate-600 text-white placeholder-slate-400 ${
                    errors.message ? "input-error" : ""
                  }`}
                  onKeyPress={handleKeyPress}
                  disabled={isLoading}
                  {...register("message", {
                    required: "Message is required",
                    minLength: {
                      value: 1,
                      message: "Message must be at least 1 character",
                    },
                    maxLength: {
                      value: 500,
                      message: "Message must be less than 500 characters",
                    },
                  })}
                />
                {errors.message && (
                  <p className="text-red-400 text-xs mt-1">
                    {errors.message.message}
                  </p>
                )}
              </div>
              <button
                type="submit"
                className="btn btn-m btn-primary px-3 bg-blue-500 hover:bg-blue-600 border-blue-500 text-white disabled:bg-slate-600 disabled:border-slate-600"
                disabled={isLoading}
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Payment Modal */}
      <PaymentPage
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onSuccess={handlePaymentSuccess}
      />
    </>
  );
};

export default ChartAi;