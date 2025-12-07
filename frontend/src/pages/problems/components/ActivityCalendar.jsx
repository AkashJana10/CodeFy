// components/ActivityCalendar.js
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Flame,
  Target,
  CheckCircle,
  Circle,
  Crown,
  Zap,
  Star,
  Trophy,
} from "lucide-react";

const ActivityCalendar = ({
  currentDate,
  activityData,
  potdProblems,
  currentMonthStats,
  onNavigateMonth,
  onGoToToday,
  toLocalDateString,
  getTodayDateString,
}) => {
  const getActivityLevel = (hasPotd) => {
    if (hasPotd) return "bg-gradient-to-br from-green-500 to-teal-500";
    return "bg-slate-700 border border-slate-600";
  };

  const getActivityTooltip = (date, hasPotd, problems = []) => {
    if (!hasPotd) return `${date}\nNo POTD solved`;

    if (problems.length > 0) {
      const problemList = problems.map((p) => p.title).join(", ");
      return `${date}\n${problemList}`;
    }

    return `${date}\nPOTD solved`;
  };

  const generateCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const firstDayOfWeek = firstDay.getDay();
    const totalDays = lastDay.getDate();

    const days = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push({
        date: null,
        dateString: "",
        hasPotd: false,
        isCurrentMonth: false,
        isToday: false,
        activityLevel: "bg-transparent border-transparent",
        tooltip: "",
        isEmpty: true,
        solvedProblems: [],
      });
    }

    for (let day = 1; day <= totalDays; day++) {
      const currentDay = new Date(year, month, day);
      const dateString = toLocalDateString(currentDay);
      const hasPotd = potdProblems[dateString] && potdProblems[dateString].length > 0;
      const isToday = dateString === getTodayDateString();
      const solvedProblems = potdProblems[dateString] || [];

      days.push({
        date: currentDay,
        dateString,
        hasPotd,
        isCurrentMonth: true,
        isToday,
        activityLevel: getActivityLevel(hasPotd),
        tooltip: getActivityTooltip(
          currentDay.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          hasPotd,
          solvedProblems
        ),
        isEmpty: false,
        solvedProblems,
      });
    }

    return days;
  };

  const calendarDays = generateCalendarDays();
  const monthName = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-700 p-4 lg:p-6 sticky top-20">
      {/* Header - COMPLETELY FIXED LAYOUT */}
      <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-3 mb-4">
        {/* Title Section - Takes full width on mobile, auto on larger */}
        <div className="flex items-center justify-center xs:justify-start space-x-3 flex-shrink-0">
          <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex-shrink-0">
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <div className="flex-shrink-0">
            <h3 className="text-lg font-bold text-white whitespace-nowrap">Coding Journey</h3>
            <p className="text-slate-400 text-sm whitespace-nowrap">POTD Submissions</p>
          </div>
        </div>
        
        {/* Navigation Buttons - Fixed width and proper alignment */}
        <div className="flex items-center justify-center xs:justify-end space-x-2 w-full xs:w-auto">
          <button
            onClick={() => onNavigateMonth(-1)}
            className="p-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg border border-slate-600 transition-colors flex-shrink-0"
            title="Previous Month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={onGoToToday}
            className="px-3 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 min-w-[70px] text-center"
          >
            Today
          </button>
          <button
            onClick={() => onNavigateMonth(1)}
            className="p-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg border border-slate-600 transition-colors flex-shrink-0"
            title="Next Month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Current Month */}
      <div className="text-center mb-6">
        <h4 className="text-xl font-bold text-white">
          {monthName}
        </h4>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-slate-700 rounded-xl p-3 border border-slate-600">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-gradient-to-br from-orange-500 to-amber-500 rounded-lg">
              <Flame className="w-3.5 h-3.5 text-white" />
            </div>
            <div>
              <div className="text-lg font-bold text-white">{currentMonthStats.currentStreak}</div>
              <div className="text-xs text-slate-400">Day Streak</div>
            </div>
          </div>
        </div>

        <div className="bg-slate-700 rounded-xl p-3 border border-slate-600">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-gradient-to-br from-green-500 to-teal-500 rounded-lg">
              <Target className="w-3.5 h-3.5 text-white" />
            </div>
            <div>
              <div className="text-lg font-bold text-white">{currentMonthStats.activeDays}</div>
              <div className="text-xs text-slate-400">POTD Solved</div>
            </div>
          </div>
        </div>
      </div>

      {/* Week Days Header */}
      <div className="grid grid-cols-7 gap-1 mb-3">
        {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
          <div
            key={index}
            className="text-center text-xs font-semibold text-slate-400 p-1"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 mb-6">
        {calendarDays.map((day, index) => (
          <div
            key={index}
            className={`aspect-square rounded-lg border-2 relative group flex items-center justify-center ${
              day.isEmpty
                ? "bg-transparent border-transparent"
                : `${day.activityLevel} border-transparent ${
                    day.isToday
                      ? "ring-2 ring-blue-400"
                      : ""
                  }`
            }`}
          >
            {!day.isEmpty && (
              <>
                {/* Main Content */}
                <div className="flex items-center justify-center relative z-10">
                  {day.hasPotd ? (
                    <CheckCircle className="w-4 h-4 text-white" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-500" />
                  )}
                </div>

                {/* Date Number */}
                <div
                  className={`absolute bottom-1 right-1 text-xs font-medium ${
                    day.isToday 
                      ? "text-blue-100" 
                      : day.hasPotd 
                        ? "text-white/90" 
                        : "text-slate-400"
                  }`}
                >
                  {day.date.getDate()}
                </div>

                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-slate-700 text-slate-100 text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none z-50 border border-slate-600 max-w-[180px] min-w-[120px]">
                  <div className="text-center whitespace-pre-line break-words leading-relaxed">
                    {day.tooltip}
                  </div>
                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-slate-700"></div>
                </div>

                {/* POTD Crown Badge */}
                {day.solvedProblems.length > 0 && (
                  <div className="absolute -top-1 -right-1 z-20">
                    <Crown className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                  </div>
                )}

                {/* Today's Star Badge */}
                {day.isToday && (
                  <div className="absolute -top-1 -left-1 z-20">
                    <Star className="w-2.5 h-2.5 text-blue-400 fill-blue-400" />
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </div>

      {/* Progress Section */}
      <div className="mb-6">
        <div className="flex justify-between items-center text-xs text-slate-400 mb-2">
          <span>Monthly Progress</span>
          <span className="text-blue-400 font-bold">{currentMonthStats.completionRate}%</span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full"
            style={{ width: `${currentMonthStats.completionRate}%` }}
          ></div>
        </div>
      </div>

      {/* Legend & Footer */}
      <div className="space-y-3 pt-4 border-t border-slate-700">
        <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-2">
          <div className="flex items-center justify-center xs:justify-start space-x-3 flex-wrap">
            <div className="flex items-center space-x-1">
              <div className="w-2.5 h-2.5 bg-slate-600 rounded-sm"></div>
              <span className="text-xs text-slate-400">No POTD</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2.5 h-2.5 bg-gradient-to-br from-green-500 to-teal-500 rounded-sm"></div>
              <span className="text-xs text-slate-400">POTD Solved</span>
            </div>
          </div>
          <div className="flex items-center justify-center xs:justify-end space-x-1 text-blue-400">
            <Zap className="w-3 h-3" />
            <span className="text-xs">Today</span>
          </div>
        </div>

        {/* POTD Legend */}
        {Object.keys(potdProblems).length > 0 && (
          <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-700/50 rounded-lg px-2 py-1.5 border border-slate-600">
            <div className="flex items-center space-x-2">
              <Crown className="w-3 h-3 text-yellow-400" />
              <span>POTD Solved This Month</span>
            </div>
            <div className="bg-yellow-500/20 text-yellow-400 text-xs px-1.5 py-0.5 rounded font-bold">
              {Object.keys(potdProblems).length}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityCalendar;