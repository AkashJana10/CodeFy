import { useState, useEffect } from 'react';
import { X, Check, Crown, Zap, Shield, Clock, Star, Sparkles, CreditCard, Loader, AlertCircle } from 'lucide-react';
import axiosClient from '../../utils/axiosClient';
import { useSelector } from 'react-redux';

const PaymentPage = ({ isOpen, onClose, onSuccess }) => {
  const [selectedPlan, setSelectedPlan] = useState('monthly');
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);
  const [error, setError] = useState(null);
  const { isAuthenticated, user, loading } = useSelector((state) => state.auth);

  const plans = {
    monthly: {
      name: 'Monthly Pro',
      price: 299,
      originalPrice: 399,
      savings: 'Save ₹100',
      popular: false,
      features: [
        'Unlimited AI Assistance',
        'Priority Code Analysis',
        'Advanced Debugging',
        '24/7 Priority Support',
        'Code Explanations',
        'Multiple Language Support'
      ]
    },
    yearly: {
      name: 'Yearly Pro',
      price: 2999,
      originalPrice: 4788,
      savings: 'Save ₹1789',
      popular: true,
      features: [
        'Everything in Monthly Pro',
        '2 Months FREE',
        'Early Access to Features',
        'Premium Profile Badge',
        'Custom AI Models',
        'Export Capabilities'
      ]
    }
  };

  const features = [
    { icon: Zap, text: 'Instant AI Responses', color: 'text-yellow-400' },
    { icon: Shield, text: 'Secure & Private', color: 'text-green-400' },
    { icon: Clock, text: '24/7 Availability', color: 'text-blue-400' },
    { icon: Star, text: 'Premium Support', color: 'text-purple-400' }
  ];

  useEffect(() => {
    if (isOpen) {
      setError(null);
      const interval = setInterval(() => {
        setActiveFeature((prev) => (prev + 1) % features.length);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  const loadRazorpayScript = () => {
    return new Promise((resolve, reject) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => {
        console.log('Razorpay script loaded successfully');
        resolve(true);
      };
      script.onerror = () => {
        console.error('Failed to load Razorpay script');
        reject(new Error('Failed to load payment service'));
      };
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    setIsProcessing(true);
    setError(null);

    try {
      await loadRazorpayScript();
      
      if (!window.Razorpay) {
        throw new Error('Payment service failed to load. Please refresh and try again.');
      }

      const plan = plans[selectedPlan];

      const orderResponse = await axiosClient.post('/payment/create-subscription', {
        amount: plan.price,
        planType: selectedPlan
      });

      if (!orderResponse.data.order) {
        throw new Error('Failed to create payment order');
      }

      const order = orderResponse.data.order;

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency || 'INR',
        name: 'CodeFy',
        description: `AI Assistant Pro - ${plan.name}`,
        order_id: order.id,
        handler: async function (response) {
          try {
            const verificationResponse = await axiosClient.post('/payment/verification', {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature
            });

            if (verificationResponse.data.success) {
              onSuccess();
              onClose();
            } else {
              throw new Error(verificationResponse.data.message || 'Payment verification failed');
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            setError(error.message || 'Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          name: user.firstName || 'Customer Name',
          email: user.email || 'customer@example.com',
          contact: user.phone || '9679623013'
        },
        theme: {
          color: '#6366f1'
        },
        modal: {
          ondismiss: function() {
            console.log('Payment modal dismissed');
            setIsProcessing(false);
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      
      razorpay.on('payment.failed', function (response) {
        console.error('Payment failed:', response.error);
        setError(response.error.description || 'Payment failed. Please try again.');
        setIsProcessing(false);
      });

      razorpay.open();

    } catch (error) {
      console.error('Payment initiation error:', error);
      let errorMessage = 'Failed to initiate payment. ';
      
      if (error.response) {
        // Backend error
        errorMessage += error.response.data?.message || 'Server error occurred.';
      } else if (error.request) {
        // Network error
        errorMessage += 'Network error. Please check your connection.';
      } else {
        // Other errors
        errorMessage += error.message || 'Please try again.';
      }
      
      setError(errorMessage);
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-gradient-to-br from-gray-900 to-black border border-gray-800 rounded-3xl max-w-4xl w-full mx-auto overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="relative p-8 border-b border-gray-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-r from-purple-500 to-blue-500 rounded-2xl shadow-lg">
                <Crown className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">
                  Upgrade to <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">Pro</span>
                </h2>
                <p className="text-gray-400 text-lg">Unlock unlimited AI coding assistance</p>
              </div>
            </div>
            <button
              onClick={onClose}
              disabled={isProcessing}
              className="p-3 hover:bg-gray-800 rounded-2xl transition-all duration-200 group disabled:opacity-50"
            >
              <X className="w-6 h-6 text-gray-400 group-hover:text-white" />
            </button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mx-8 mt-4 p-4 bg-red-500 bg-opacity-10 border border-red-500 border-opacity-20 rounded-xl">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <div>
                <p className="text-red-400 text-sm font-medium">Payment Error</p>
                <p className="text-red-300 text-sm mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8 p-8">
          {/* Left Side - Plans & Features */}
          <div className="space-y-6">
            {/* Plan Selection */}
            <div className="bg-gray-800 rounded-2xl p-1">
              <div className="flex gap-1">
                {Object.keys(plans).map((plan) => (
                  <button
                    key={plan}
                    onClick={() => setSelectedPlan(plan)}
                    disabled={isProcessing}
                    className={`flex-1 py-4 px-6 rounded-xl text-center transition-all duration-300 ${
                      selectedPlan === plan
                        ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg transform scale-105'
                        : 'text-gray-300 hover:text-white hover:bg-gray-700'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <div className="font-semibold text-lg">{plans[plan].name}</div>
                    {plans[plan].popular && (
                      <div className="text-xs bg-yellow-500 text-yellow-900 px-2 py-1 rounded-full mt-1 font-bold">
                        MOST POPULAR
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Plan Details */}
            <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
              <div className="text-center mb-6">
                <div className="flex items-center justify-center gap-3 mb-2">
                  <span className="text-4xl font-bold text-white">₹{plans[selectedPlan].price}</span>
                  {selectedPlan === 'yearly' && (
                    <span className="text-lg text-gray-400 line-through">₹{plans[selectedPlan].originalPrice}</span>
                  )}
                </div>
                <div className="text-green-400 font-semibold text-sm">
                  {plans[selectedPlan].savings}
                </div>
                <p className="text-gray-400 text-sm mt-1">
                  {selectedPlan === 'monthly' ? 'per month' : 'per year'}
                </p>
              </div>

              {/* Features List */}
              <div className="space-y-3">
                {plans[selectedPlan].features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-3 group">
                    <div className="p-1 bg-green-500 rounded-full group-hover:scale-110 transition-transform">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-gray-200 text-sm group-hover:text-white transition-colors">
                      {feature}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Side - Payment & Benefits */}
          <div className="space-y-6">
            {/* Animated Features */}
            <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-400" />
                Why Go Pro?
              </h3>
              <div className="space-y-3">
                {features.map((feature, index) => {
                  const IconComponent = feature.icon;
                  return (
                    <div
                      key={index}
                      className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-500 ${
                        activeFeature === index
                          ? 'bg-gray-700 transform scale-105'
                          : 'opacity-70'
                      }`}
                    >
                      <IconComponent className={`w-5 h-5 ${feature.color}`} />
                      <span className="text-gray-200 text-sm">{feature.text}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Payment Button */}
            <button
              onClick={handlePayment}
              disabled={isProcessing}
              className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3 shadow-lg"
            >
              {isProcessing ? (
                <>
                  <Loader className="w-6 h-6 animate-spin" />
                  Preparing Payment...
                </>
              ) : (
                <>
                  <Zap className="w-6 h-6" />
                  Upgrade to Pro - ₹{plans[selectedPlan].price}
                </>
              )}
            </button>

            {/* Security Badge */}
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 text-gray-400 text-sm">
                <Shield className="w-4 h-4" />
                Secure payment powered by Razorpay
              </div>
            </div>

            {/* Debug Info (remove in production) */}
            {import.meta.env.DEV && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    console.log('Razorpay available:', !!window.Razorpay);
                    console.log('API Key:', import.meta.env.VITE_RAZORPAY_KEY_ID ? 'Set' : 'Not set');
                    console.log('User info:', JSON.parse(localStorage.getItem('user') || '{}'));
                  }}
                  className="text-xs text-gray-500 underline"
                >
                  Debug Info
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-800 border-t border-gray-700 p-6">
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-white font-semibold">30-Day</div>
              <div className="text-gray-400 text-sm">Money Back</div>
            </div>
            <div>
              <div className="text-white font-semibold">Cancel</div>
              <div className="text-gray-400 text-sm">Anytime</div>
            </div>
            <div>
              <div className="text-white font-semibold">24/7</div>
              <div className="text-gray-400 text-sm">Support</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;