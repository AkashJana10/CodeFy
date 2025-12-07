import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import Footer from "../../components/Footer";
import {
  fetchProblems,
  clearError,
  fetchSolvedProblems,
} from "../../slicer/problemSlice";
import {
  Trophy,
  TrendingUp,
  Target,
  Zap,
  ArrowRight,
  CheckCircle,
  Crown,
  Users,
  Award,
  BookOpen,
  ChevronRight,
  Sparkles,
} from "lucide-react";

const Home = () => {
  const { user } = useSelector((state) => state.auth);
  const {
    problems,
    solvedProblems,
    loading: problemsLoading,
    error: problemsError,
    operationLoading: solvedProblemsLoading,
    operationError: solvedProblemsError,
    totalProblems: totalProblemsCount,
  } = useSelector((state) => state.problems);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [userStats, setUserStats] = useState({
    easy: 0,
    medium: 0,
    hard: 0,
    total: 0,
  });

  const [difficultyCounts, setDifficultyCounts] = useState({
    easy: 0,
    medium: 0,
    hard: 0,
  });

  // Fetch initial data - only first page for home stats
  useEffect(() => {
    dispatch(fetchProblems({ page: 1, limit: 50 })); // Fetch more for better stats
    if (user) {
      dispatch(fetchSolvedProblems());
    }
  }, [user, dispatch]);

  useEffect(() => {
    return () => {
      if (problemsError || solvedProblemsError) {
        dispatch(clearError());
      }
    };
  }, [problemsError, solvedProblemsError, dispatch]);

  // Calculate difficulty counts from problems
  useEffect(() => {
    if (problems.length > 0) {
      const counts = {
        easy: problems.filter((p) => p.difficulty?.toLowerCase() === "easy")
          .length,
        medium: problems.filter((p) => p.difficulty?.toLowerCase() === "medium")
          .length,
        hard: problems.filter((p) => p.difficulty?.toLowerCase() === "hard")
          .length,
      };
      setDifficultyCounts(counts);
    }
  }, [problems]);

  // Calculate user stats
  useEffect(() => {
    if (problems.length > 0 && solvedProblems.length > 0) {
      const solvedProblemIds = new Set(
        solvedProblems.map((problem) => problem._id)
      );

      const solvedEasy = problems.filter(
        (problem) =>
          problem.difficulty?.toLowerCase() === "easy" &&
          solvedProblemIds.has(problem._id)
      ).length;

      const solvedMedium = problems.filter(
        (problem) =>
          problem.difficulty?.toLowerCase() === "medium" &&
          solvedProblemIds.has(problem._id)
      ).length;

      const solvedHard = problems.filter(
        (problem) =>
          problem.difficulty?.toLowerCase() === "hard" &&
          solvedProblemIds.has(problem._id)
      ).length;

      setUserStats({
        easy: solvedEasy,
        medium: solvedMedium,
        hard: solvedHard,
        total: solvedEasy + solvedMedium + solvedHard,
      });
    } else {
      setUserStats({
        easy: 0,
        medium: 0,
        hard: 0,
        total: 0,
      });
    }
  }, [problems, solvedProblems]);

  const getProgressPercentage = (solved, total) => {
    return total > 0 ? Math.round((solved / total) * 100) : 0;
  };

  const getTotalProblemsCount = () => {
    // Use totalProblemsCount from Redux if available, otherwise fallback to current problems length
    return totalProblemsCount > 0 ? totalProblemsCount : problems.length;
  };

  const quickActions = [
    {
      title: "Daily Challenge",
      description: "Solve today's featured problem",
      icon: Zap,
      gradient: "from-blue-500 to-purple-600",
      buttonText: "Start Challenge",
      onClick: () => navigate("/problems"),
    },
    {
      title: "Study Plan",
      description: "Follow a structured learning path",
      icon: BookOpen,
      gradient: "from-green-500 to-teal-600",
      buttonText: "View Plans",
      onClick: () => navigate("/study-plan"),
    },
    {
      title: "Mock Interview",
      description: "Practice with real interview questions",
      icon: Users,
      gradient: "from-orange-500 to-red-500",
      buttonText: "Start Practice",
      onClick: () => navigate("/interview"),
    },
  ];

  const features = [
    {
      title: "Curated Problems",
      description: "Hand-picked problems from top companies",
      icon: Target,
      color: "text-blue-400",
    },
    {
      title: "Progress Tracking",
      description: "Monitor your improvement over time",
      icon: TrendingUp,
      color: "text-green-400",
    },
    {
      title: "Community Solutions",
      description: "Learn from other developers' approaches",
      icon: Users,
      color: "text-purple-400",
    },
    {
      title: "Premium Content",
      description: "Access exclusive problems and solutions",
      icon: Crown,
      color: "text-yellow-400",
    },
  ];

  const isLoading = problemsLoading || (user && solvedProblemsLoading);
  const hasError = problemsError || solvedProblemsError;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black">
        <div className="pt-20 flex items-center justify-center min-h-screen">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-white text-lg font-medium">Loading CodeFy...</p>
          </div>
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="min-h-screen bg-black">
        <div className="pt-20 flex items-center justify-center min-h-screen">
          <div className="text-center space-y-4">
            <div className="text-red-500 text-lg font-medium">
              Failed to load: {problemsError || solvedProblemsError}
            </div>
            <button
              onClick={() => {
                dispatch(fetchProblems({ page: 1, limit: 50 }));
                if (user) {
                  dispatch(fetchSolvedProblems());
                }
              }}
              className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <main className="pt-10">
        <section className="relative bg-gradient-to-br from-gray-900 via-black to-gray-900 border-b border-gray-800">
          <div className="container mx-auto px-4 py-20">
            <div className="text-center max-w-4xl mx-auto">
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <div className="w-20 h-20 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl flex items-center justify-center">
                    <Sparkles className="w-10 h-10 text-white" />
                  </div>
                  <div className="absolute -top-2 -right-2">
                    <div className="bg-green-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                      NEW
                    </div>
                  </div>
                </div>
              </div>

              <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
                Master Your Coding
                <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                  {" "}
                  Skills
                </span>
              </h1>

              <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
                Level up your coding abilities with {getTotalProblemsCount()}+
                curated challenges, real-world problems, and comprehensive
                learning paths.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => navigate("/problems")}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  Start Solving
                  <ArrowRight className="w-5 h-5" />
                </button>

                <button
                  onClick={() => navigate("/study-plan")}
                  className="border border-gray-700 hover:border-orange-500 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 hover:bg-gray-800 flex items-center justify-center gap-2"
                >
                  <BookOpen className="w-5 h-5" />
                  Study Plans
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-white mb-4">
                Track Your Progress
              </h2>
              <p className="text-gray-400 text-lg">
                Monitor your coding journey with detailed statistics
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-rows-2 md:grid-cols-4 gap-6 max-w-6xl mx-auto">
              {/* Total Solved - Large Card */}
              <div className="md:row-span-2 bg-gray-900 rounded-2xl border border-gray-800 p-8">
                <div className="flex flex-col h-full justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center">
                        <Trophy className="w-6 h-6 text-green-400" />
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Total Solved</p>
                        <p className="text-3xl font-bold text-white">
                          {userStats.total}
                        </p>
                      </div>
                    </div>
                    {!user && (
                      <p className="text-gray-400 text-sm mt-4">
                        Login to track your progress and unlock detailed
                        analytics
                      </p>
                    )}
                  </div>

                  {user && (
                    <div className="space-y-4 mt-6">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-400">Overall Progress</span>
                        <span className="text-green-400 font-semibold">
                          {getProgressPercentage(
                            userStats.total,
                            getTotalProblemsCount()
                          )}
                          %
                        </span>
                      </div>
                      <div className="w-full bg-gray-800 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full transition-all duration-1000"
                          style={{
                            width: `${getProgressPercentage(
                              userStats.total,
                              getTotalProblemsCount()
                            )}%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Easy Problems */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                    </div>
                    <div>
                      <p className="text-green-400 font-semibold">Easy</p>
                      <p className="text-2xl font-bold text-white">
                        {userStats.easy}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-400 text-sm">
                      of {difficultyCounts.easy}
                    </p>
                    <p className="text-green-400 font-bold text-sm">
                      {getProgressPercentage(
                        userStats.easy,
                        difficultyCounts.easy
                      )}
                      %
                    </p>
                  </div>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full transition-all duration-1000"
                    style={{
                      width: `${getProgressPercentage(
                        userStats.easy,
                        difficultyCounts.easy
                      )}%`,
                    }}
                  ></div>
                </div>
              </div>

              {/* Medium Problems */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-yellow-500/10 rounded-lg flex items-center justify-center">
                      <Target className="w-5 h-5 text-yellow-400" />
                    </div>
                    <div>
                      <p className="text-yellow-400 font-semibold">Medium</p>
                      <p className="text-2xl font-bold text-white">
                        {userStats.medium}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-400 text-sm">
                      of {difficultyCounts.medium}
                    </p>
                    <p className="text-yellow-400 font-bold text-sm">
                      {getProgressPercentage(
                        userStats.medium,
                        difficultyCounts.medium
                      )}
                      %
                    </p>
                  </div>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-2">
                  <div
                    className="bg-yellow-500 h-2 rounded-full transition-all duration-1000"
                    style={{
                      width: `${getProgressPercentage(
                        userStats.medium,
                        difficultyCounts.medium
                      )}%`,
                    }}
                  ></div>
                </div>
              </div>

              {/* Hard Problems */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-500/10 rounded-lg flex items-center justify-center">
                      <Award className="w-5 h-5 text-red-400" />
                    </div>
                    <div>
                      <p className="text-red-400 font-semibold">Hard</p>
                      <p className="text-2xl font-bold text-white">
                        {userStats.hard}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-400 text-sm">
                      of {difficultyCounts.hard}
                    </p>
                    <p className="text-red-400 font-bold text-sm">
                      {getProgressPercentage(
                        userStats.hard,
                        difficultyCounts.hard
                      )}
                      %
                    </p>
                  </div>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-2">
                  <div
                    className="bg-red-500 h-2 rounded-full transition-all duration-1000"
                    style={{
                      width: `${getProgressPercentage(
                        userStats.hard,
                        difficultyCounts.hard
                      )}%`,
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 bg-gray-900/50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-white mb-4">
                Why Choose CodeFy?
              </h2>
              <p className="text-gray-400 text-lg">
                Everything you need to ace your coding interviews
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={index}
                    className="bg-gray-900 rounded-2xl border border-gray-800 p-6 hover:border-orange-500/50 transition-all duration-300 group"
                  >
                    <div className="flex flex-col items-center text-center">
                      <div className="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                        <Icon className={`w-6 h-6 ${feature.color}`} />
                      </div>
                      <h3 className="text-white font-semibold text-lg mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-gray-400 text-sm">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Quick Actions Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-white mb-4">
                Get Started
              </h2>
              <p className="text-gray-400 text-lg">
                Jump right into coding practice
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <div
                    key={index}
                    className={`bg-gradient-to-br ${action.gradient} rounded-2xl p-8 text-white relative overflow-hidden group hover:scale-105 transition-transform duration-300`}
                  >
                    <div className="relative z-10">
                      <div className="flex items-center gap-3 mb-4">
                        <Icon className="w-6 h-6" />
                        <h3 className="font-bold text-lg">{action.title}</h3>
                      </div>
                      <p className="text-white/80 mb-6">{action.description}</p>
                      <button
                        onClick={action.onClick}
                        className="bg-white text-gray-900 px-6 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-colors duration-300 flex items-center gap-2 group-hover:gap-3"
                      >
                        {action.buttonText}
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="absolute top-4 right-4 opacity-20">
                      <Icon className="w-16 h-16" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Home;
