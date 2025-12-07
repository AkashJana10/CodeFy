import { ArrowLeft } from "lucide-react";

const BackButton = ({ onCancel }) => {
  return (
    <div className="fixed bottom-6 right-6">
      <button
        onClick={onCancel}
        className="group inline-flex items-center justify-center px-5 py-3 font-medium text-slate-700 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg hover:shadow-xl border border-slate-200/60 hover:bg-white transition-all duration-200 hover:-translate-y-0.5"
      >
        <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
        Back to Problems
      </button>
    </div>
  );
};

export default BackButton;