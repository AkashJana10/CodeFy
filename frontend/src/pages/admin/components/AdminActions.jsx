import { Plus } from "lucide-react";

const AdminActions = ({ onCreateProblem }) => {
  return (
    <button 
      onClick={onCreateProblem}
      className="group relative inline-flex items-center justify-center px-6 py-3 font-semibold text-white bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 hover:from-blue-600 hover:to-purple-700 active:scale-95"
    >
      <Plus className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
      New Problem
    </button>
  );
};

export default AdminActions;