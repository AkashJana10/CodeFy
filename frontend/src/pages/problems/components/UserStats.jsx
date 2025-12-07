import { Trophy, Award, Star, TrendingUp } from 'lucide-react';

const UserStats = ({ userStats }) => {
  const stats = [
    {
      label: 'Easy Solved',
      value: userStats.easy,
      color: 'text-green-400',
      icon: Trophy,
      bgColor: 'bg-gray-800'
    },
    {
      label: 'Medium Solved',
      value: userStats.medium,
      color: 'text-yellow-400',
      icon: Award,
      bgColor: 'bg-gray-800'
    },
    {
      label: 'Hard Solved',
      value: userStats.hard,
      color: 'text-red-400',
      icon: Star,
      bgColor: 'bg-gray-800'
    },
    {
      label: 'Total Solved',
      value: userStats.total,
      color: 'text-orange-400',
      icon: TrendingUp,
      bgColor: 'bg-gray-800'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div key={index} className={`${stat.bgColor} rounded-xl border border-gray-800 p-6 shadow-lg`}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className={`text-2xl font-bold ${stat.color}`}>{stat.value}</h3>
                <p className="text-gray-400 text-sm font-medium">{stat.label}</p>
              </div>
              <Icon className={`w-8 h-8 ${stat.color} opacity-80`} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default UserStats;