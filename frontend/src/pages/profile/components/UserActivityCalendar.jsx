import { useState, useEffect, useRef } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Flame,
  Target,
  Zap,
  Trophy,
  Activity,
} from "lucide-react";

const UserActivityCalendar = ({ submissions = [] }) => {
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [activityData, setActivityData] = useState({});
  const [hoveredDay, setHoveredDay] = useState(null);
  const [scrollPosition, setScrollPosition] = useState(0);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const scrollContainerRef = useRef(null);

  // FIXED: Process submissions to create activity data
  // FIXED: Process submissions to create activity data
  useEffect(() => {
    if (submissions && submissions.length > 0) {
      const activityMap = {};

      submissions.forEach((submission) => {
        const dateField =
          submission.submittedAt ||
          submission.updatedAt ||
          submission.createdAt;
        if (dateField) {
          const submissionDate = new Date(dateField);
          // Use the same local date string conversion
          const dateString = toLocalDateString(submissionDate);
          activityMap[dateString] = (activityMap[dateString] || 0) + 1;
        }
      });

      setActivityData(activityMap);
    } else {
      setActivityData({});
    }
  }, [submissions]);

  // Auto-scroll to current month
  useEffect(() => {
    const scrollToCurrentMonth = () => {
      if (scrollContainerRef.current && isInitialLoad) {
        const currentMonth = new Date().getMonth();
        const monthWidth = 300;
        const gap = 20; 
        const scrollTo = (monthWidth + gap) * currentMonth;
        scrollContainerRef.current.scrollLeft = scrollTo;
        setScrollPosition(scrollTo);
        setIsInitialLoad(false);
      }
    };
    const timer = setTimeout(scrollToCurrentMonth, 300);
    return () => clearTimeout(timer);
  }, [currentYear, isInitialLoad]);

  useEffect(() => {
    if (currentYear === new Date().getFullYear()) {
      setIsInitialLoad(true);
    }
  }, [currentYear]);

  const toLocalDateString = (date) => {
    if (!date) return "";
    return new Date(date.getFullYear(), date.getMonth(), date.getDate())
      .toISOString()
      .split("T")[0];
  };

  const getTodayDateString = () => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), today.getDate())
      .toISOString()
      .split("T")[0];
  };

  const getActivityLevel = (count) => {
    if (count === 0) return "bg-gray-800/50 border-gray-700/50";
    if (count === 1) return "bg-green-500/60 border-green-400/60";
    if (count === 2) return "bg-green-500/80 border-green-400/80";
    if (count >= 3) return "bg-green-500 border-green-400";
    return "bg-gray-800/50 border-gray-700/50";
  };

  const getActivityTooltip = (date, count) => {
    if (count === 0) return `${date}: No submissions`;
    return `${date}: ${count} submission${count > 1 ? "s" : ""}`;
  };

  const generateMonthCalendar = (month, year) => {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const firstDayOfWeek = firstDay.getDay();
    const totalDays = lastDay.getDate();
    const days = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push({
        date: null,
        dateString: "",
        activityCount: 0,
        isCurrentMonth: false,
        isToday: false,
        activityLevel: "bg-transparent border-transparent",
        tooltip: "",
        isEmpty: true,
      });
    }
    for (let day = 1; day <= totalDays; day++) {
      const currentDay = new Date(year, month, day);
      const dateString = toLocalDateString(currentDay);
      const activityCount = activityData[dateString] || 0;
      const isToday = dateString === getTodayDateString();
      days.push({
        date: currentDay,
        dateString,
        activityCount,
        isCurrentMonth: true,
        isToday,
        activityLevel: getActivityLevel(activityCount),
        tooltip: getActivityTooltip(
          currentDay.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          activityCount
        ),
        isEmpty: false,
      });
    }

    return days;
  };

  const navigateYear = (direction) => {
    setCurrentYear((prev) => prev + direction);
  };

  const handleGoToToday = () => {
    const today = new Date();
    const currentYear = today.getFullYear();
    setCurrentYear(currentYear);
    setIsInitialLoad(true);
  };

  const calculateYearStats = (year) => {
    const yearStart = new Date(year, 0, 1);
    const yearEnd = new Date(year, 11, 31);

    const yearSubmissions = submissions.filter((submission) => {
      const dateField =
        submission.submittedAt || submission.updatedAt || submission.createdAt;
      if (!dateField) return false;

      const submissionDate = new Date(dateField);
      const submissionYear = submissionDate.getFullYear();
      return submissionYear === year;
    });

    const yearActivityData = {};
    yearSubmissions.forEach((submission) => {
      const dateField =
        submission.submittedAt || submission.updatedAt || submission.createdAt;
      const submissionDate = new Date(dateField);
      const dateString = toLocalDateString(submissionDate);
      yearActivityData[dateString] = (yearActivityData[dateString] || 0) + 1;
    });

    return {
      totalDays: Object.keys(yearActivityData).length,
      maxStreak: calculateMaxStreak(yearActivityData),
      currentStreak: calculateCurrentStreak(yearActivityData),
      totalSubmissions: yearSubmissions.length,
    };
  };

  function calculateMaxStreak(activity) {
    const dates = Object.keys(activity)
      .filter((date) => activity[date] > 0)
      .sort();

    if (dates.length === 0) return 0;

    let maxStreak = 1;
    let currentStreak = 1;

    for (let i = 1; i < dates.length; i++) {
      const prevDate = new Date(dates[i - 1]);
      const currentDate = new Date(dates[i]);
      const diffTime = currentDate - prevDate;
      const diffDays = diffTime / (1000 * 60 * 60 * 24);

      if (diffDays === 1) {
        currentStreak++;
        maxStreak = Math.max(maxStreak, currentStreak);
      } else {
        currentStreak = 1;
      }
    }

    return maxStreak;
  }

  function calculateCurrentStreak(activity) {
    const today = new Date();
    const todayString = getTodayDateString();

    let currentStreak = 0;
    let currentDate = new Date(today);

    // Check today first
    if (activity[todayString] && activity[todayString] > 0) {
      currentStreak++;
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      // If today is not solved, start from yesterday
      currentDate.setDate(currentDate.getDate() - 1);
    }

    // Check consecutive previous days
    while (true) {
      const dateString = toLocalDateString(currentDate);
      if (activity[dateString] && activity[dateString] > 0) {
        currentStreak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }

    return currentStreak;
  }

  const getDisplayYears = () => {
    return [currentYear - 1, currentYear, currentYear + 1];
  };

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const handleScroll = (direction) => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const scrollAmount = 400;

      if (direction === "left") {
        container.scrollLeft -= scrollAmount;
      } else {
        container.scrollLeft += scrollAmount;
      }

      setScrollPosition(container.scrollLeft);
    }
  };

  const handleScrollContainerScroll = () => {
    if (scrollContainerRef.current) {
      setScrollPosition(scrollContainerRef.current.scrollLeft);
    }
  };

  const canScrollLeft = scrollPosition > 0;
  const canScrollRight = scrollContainerRef.current
    ? scrollPosition <
      scrollContainerRef.current.scrollWidth -
        scrollContainerRef.current.clientWidth
    : false;

  const displayYears = getDisplayYears();
  const currentYearStats = calculateYearStats(currentYear);
  const isCurrentYear = currentYear === new Date().getFullYear();
  const currentMonthIndex = new Date().getMonth();

  return (
    <div className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-xl rounded-2xl border border-gray-700/50 p-6 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl shadow">
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Activity Calendar</h3>
            <p className="text-gray-400 text-sm">
              Your coding journey across years
            </p>
          </div>
        </div>

        <div className="text-center">
          <h2 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
            {currentYear}
          </h2>
          <p className="text-gray-400 text-sm mt-2">
            {isCurrentYear ? "Current Year" : "Selected Year"}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => navigateYear(-1)}
            className="p-2 bg-gray-700/50 hover:bg-gray-600/50 text-white rounded-lg transition-all duration-200 border border-gray-600/50"
            title="Previous Year"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={handleGoToToday}
            className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-lg transition-all duration-200 text-sm font-medium flex items-center space-x-2"
          >
            <Calendar className="w-4 h-4" />
            <span>Today</span>
          </button>

          <button
            onClick={() => navigateYear(1)}
            className="p-2 bg-gray-700/50 hover:bg-gray-600/50 text-white rounded-lg transition-all duration-200 border border-gray-600/50"
            title="Next Year"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Stats Cards for Current Year */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <div className="bg-gray-700/30 rounded-lg p-3 border border-gray-600/30 text-center">
          <div className="flex items-center justify-center space-x-2 mb-1">
            <Activity className="w-4 h-4 text-green-400" />
            <span className="text-green-400 font-bold text-base">
              {currentYearStats.totalSubmissions}
            </span>
          </div>
          <div className="text-xs text-gray-400">Submissions</div>
        </div>
        <div className="bg-gray-700/30 rounded-lg p-3 border border-gray-600/30 text-center">
          <div className="flex items-center justify-center space-x-2 mb-1">
            <Target className="w-4 h-4 text-blue-400" />
            <span className="text-blue-400 font-bold text-base">
              {currentYearStats.totalDays}
            </span>
          </div>
          <div className="text-xs text-gray-400">Active Days</div>
        </div>
        <div className="bg-gray-700/30 rounded-lg p-3 border border-gray-600/30 text-center">
          <div className="flex items-center justify-center space-x-2 mb-1">
            <Flame className="w-4 h-4 text-orange-400" />
            <span className="text-orange-400 font-bold text-base">
              {currentYearStats.currentStreak}
            </span>
          </div>
          <div className="text-xs text-gray-400">Streak</div>
        </div>
        <div className="bg-gray-700/30 rounded-lg p-3 border border-gray-600/30 text-center">
          <div className="flex items-center justify-center space-x-2 mb-1">
            <Trophy className="w-4 h-4 text-purple-400" />
            <span className="text-purple-400 font-bold text-base">
              {currentYearStats.maxStreak}
            </span>
          </div>
          <div className="text-xs text-gray-400">Max Streak</div>
        </div>
      </div>

      {/* Scrollable Full Year Calendar */}
      <div className="relative">
        {/* Scroll Left Button */}
        {canScrollLeft && (
          <button
            onClick={() => handleScroll("left")}
            className="absolute left-0 top-1/2 transform -translate-y-1/2 z-10 p-3 bg-gray-700/80 hover:bg-gray-600/80 text-white rounded-full transition-all duration-200 border border-gray-600/50 shadow-lg"
            title="Scroll left"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {/* Scroll Right Button */}
        {canScrollRight && (
          <button
            onClick={() => handleScroll("right")}
            className="absolute right-0 top-1/2 transform -translate-y-1/2 z-10 p-3 bg-gray-700/80 hover:bg-gray-600/80 text-white rounded-full transition-all duration-200 border border-gray-600/50 shadow-lg"
            title="Scroll right"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}

        {/* Full Year Calendar - Horizontal Scroll */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScrollContainerScroll}
          className="flex space-x-6 overflow-x-auto pb-4 scrollbar-hide"
          style={{ scrollBehavior: "smooth" }}
        >
          {monthNames.map((monthName, monthIndex) => {
            const monthDays = generateMonthCalendar(monthIndex, currentYear);
            const activeDays = monthDays.filter(
              (day) => day.activityCount > 0 && !day.isEmpty
            ).length;

            const currentDate = new Date();
            const isCurrentMonth =
              currentYear === currentDate.getFullYear() &&
              monthIndex === currentDate.getMonth();

            return (
              <div
                key={monthIndex}
                className={`flex-shrink-0 w-80 bg-gray-700/20 rounded-lg p-4 border transition-all duration-300 ${
                  isCurrentMonth
                    ? "border-green-500/50 shadow-lg shadow-green-500/10"
                    : "border-gray-600/30 hover:border-gray-500/50"
                }`}
              >
                {/* Month Header */}
                <div className="text-center mb-3">
                  <h4
                    className={`text-lg font-semibold mb-1 ${
                      isCurrentMonth ? "text-green-400" : "text-white"
                    }`}
                  >
                    {monthName} {currentYear}
                    {isCurrentMonth && (
                      <span className="ml-2 text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full">
                        Current
                      </span>
                    )}
                  </h4>
                  <div className="text-sm text-gray-400 bg-gray-800/50 rounded px-3 py-1 inline-block">
                    {activeDays} active day{activeDays !== 1 ? "s" : ""}
                  </div>
                </div>

                {/* Week Days Header */}
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
                    <div
                      key={index}
                      className="text-center text-xs font-medium text-gray-400"
                    >
                      {day}
                    </div>
                  ))}
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-1">
                  {monthDays.map((day, dayIndex) => {
                    const dayKey = `${currentYear}-${monthIndex}-${dayIndex}`;
                    const isHovered = hoveredDay === dayKey;

                    return (
                      <div
                        key={dayIndex}
                        className="relative"
                        onMouseEnter={() => setHoveredDay(dayKey)}
                        onMouseLeave={() => setHoveredDay(null)}
                      >
                        {/* Main Day Square */}
                        <div
                          className={`w-7 h-7 rounded border transition-all duration-200 flex items-center justify-center ${
                            day.isEmpty
                              ? "bg-transparent border-transparent"
                              : `${day.activityLevel} ${
                                  day.isToday ? "ring-2 ring-amber-400" : ""
                                } ${
                                  isHovered
                                    ? "scale-125 shadow-lg z-50"
                                    : "hover:scale-110"
                                }`
                          }`}
                          style={{
                            position: "relative",
                            zIndex: isHovered ? 50 : 1,
                          }}
                        >
                          {!day.isEmpty && (
                            <>
                              {/* Date Number */}
                              <span
                                className={`text-xs font-medium ${
                                  day.isToday
                                    ? "text-amber-100 font-bold"
                                    : day.activityCount > 0
                                    ? "text-white"
                                    : "text-gray-300"
                                }`}
                              >
                                {day.date.getDate()}
                              </span>

                              {/* Activity Indicator */}
                              {day.activityCount > 0 && (
                                <div className="absolute inset-0 rounded bg-gradient-to-br from-green-400/20 to-emerald-400/10 pointer-events-none"></div>
                              )}
                            </>
                          )}
                        </div>

                        {/* Tooltip */}
                        {isHovered && !day.isEmpty && (
                          <div
                            className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 z-50"
                            style={{
                              filter:
                                "drop-shadow(0 4px 6px rgba(0, 0, 0, 0.5))",
                            }}
                          >
                            <div className="px-2 py-1 bg-gray-800 text-white text-xs rounded border border-gray-600 whitespace-nowrap">
                              {day.tooltip}
                              <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800"></div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Progress Bar */}
                <div className="mt-3">
                  <div className="w-full bg-gray-700/50 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-green-400 to-emerald-500 h-2 rounded-full transition-all duration-500 ease-out"
                      style={{
                        width: `${Math.round(
                          (activeDays /
                            monthDays.filter((day) => !day.isEmpty).length) *
                            100
                        )}%`,
                      }}
                    ></div>
                  </div>
                  <div className="text-xs text-gray-400 text-center mt-1">
                    {Math.round(
                      (activeDays /
                        monthDays.filter((day) => !day.isEmpty).length) *
                        100
                    )}
                    % active
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-700/50">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-gray-700/50 rounded border border-gray-600/50"></div>
            <span className="text-xs text-gray-400">None</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-green-500/60 rounded border border-green-400/60"></div>
            <span className="text-xs text-gray-400">1+</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-green-500 rounded border border-green-400"></div>
            <span className="text-xs text-gray-400">3+</span>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1 text-amber-400">
            <Zap className="w-3 h-3" />
            <span className="text-xs font-medium">Today</span>
          </div>
          <div className="flex items-center space-x-1 text-green-400">
            <Calendar className="w-3 h-3" />
            <span className="text-xs font-medium">Current Month</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserActivityCalendar;
