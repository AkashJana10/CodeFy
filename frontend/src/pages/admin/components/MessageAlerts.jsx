import { AlertCircle, CheckCircle } from "lucide-react";

const MessageAlerts = ({ error, success }) => {
  if (!error && !success) return null;

  return (
    <div className="max-w-7xl mx-auto px-6 pt-4">
      {error && (
        <AlertMessage 
          type="error" 
          message={error} 
          icon={AlertCircle}
        />
      )}
      {success && (
        <AlertMessage 
          type="success" 
          message={success} 
          icon={CheckCircle}
        />
      )}
    </div>
  );
};

const AlertMessage = ({ type, message, icon: Icon }) => {
  const styles = {
    error: {
      container: "alert-error border-l-red-500 bg-white text-slate-800",
      icon: "text-red-500"
    },
    success: {
      container: "alert-success border-l-emerald-500 bg-white text-slate-800",
      icon: "text-emerald-500"
    }
  };

  const style = styles[type] || styles.error;

  return (
    <div className={`shadow-lg rounded-2xl border-l-4 ${style.container} backdrop-blur-sm`}>
      <div className="flex items-center space-x-3 p-4">
        <Icon className={`w-6 h-6 flex-shrink-0 ${style.icon}`} />
        <span className="font-medium">{message}</span>
      </div>
    </div>
  );
};

export default MessageAlerts;