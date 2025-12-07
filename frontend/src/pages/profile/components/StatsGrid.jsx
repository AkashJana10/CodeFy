import { CheckCircle, Star, Trophy, TrendingUp } from "lucide-react";

const StatsGrid = ({ stats }) => {
  const statCards = [
    {
      label: "Easy Solved",
      value: stats.easy,
      color: "text-green-400",
      bgColor: "bg-green-400/10",
      borderColor: "border-green-400/30",
      icon: CheckCircle,
      iconColor: "text-green-400",
      gradient: "from-green-500 to-emerald-500"
    },
    {
      label: "Medium Solved",
      value: stats.medium,
      color: "text-yellow-400",
      bgColor: "bg-yellow-400/10",
      borderColor: "border-yellow-400/30",
      icon: Star,
      iconColor: "text-yellow-400",
      gradient: "from-yellow-500 to-amber-500"
    },
    {
      label: "Hard Solved",
      value: stats.hard,
      color: "text-red-400",
      bgColor: "bg-red-400/10",
      borderColor: "border-red-400/30",
      icon: Trophy,
      iconColor: "text-red-400",
      gradient: "from-red-500 to-pink-500"
    },
    {
      label: "Total Solved",
      value: stats.total,
      color: "text-blue-400",
      bgColor: "bg-blue-400/10",
      borderColor: "border-blue-400/30",
      icon: TrendingUp,
      iconColor: "text-blue-400",
      gradient: "from-blue-500 to-cyan-500"
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {statCards.map((stat, index) => {
        const IconComponent = stat.icon;
        
        return (
          <div 
            key={index}
            className={`rounded-xl border ${stat.borderColor} p-6 text-center ${stat.bgColor} transition-all duration-300 hover:scale-105 hover:shadow-xl group relative overflow-hidden`}
          >
            {/* Animated background on hover */}
            <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>
            
            <div className="flex justify-center mb-3 relative z-10">
              <div className={`p-2 rounded-lg bg-gradient-to-br ${stat.gradient} opacity-80 group-hover:opacity-100 transition-opacity duration-300`}>
                <IconComponent className="w-6 h-6 text-white" />
              </div>
            </div>
            
            <div className={`text-3xl font-bold ${stat.color} mb-2 relative z-10`}>
              {stat.value}
            </div>
            
            <div className="text-gray-400 text-sm font-medium relative z-10">
              {stat.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsGrid;