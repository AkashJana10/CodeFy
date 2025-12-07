import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  fetchProblems,
  clearError,
  fetchSolvedProblems,
} from "../../slicer/problemSlice";
import ActivityCalendar from "./components/ActivityCalendar";
import ProblemOfTheDay from "./components/ProblemOfTheDay";
import ProblemsFilter from "./components/ProblemsFilter";
import ProblemsTable from "./components/ProblemsTable";
import LoadingState from "./components/LoadingState";
import ErrorState from "./components/ErrorState";
import { Code } from "lucide-react";
import axiosClient from "../../utils/axiosClient";

const Problems = () => {
  const { user } = useSelector((state) => state.auth);
  const {
    problems,
    solvedProblems,
    loading: problemsLoading,
    error: problemsError,
    operationLoading: solvedProblemsLoading,
    operationError: solvedProblemsError,
    hasMore,
    currentPage: reduxCurrentPage,
    isFetchingMore,
  } = useSelector((state) => state.problems);

  const [filters, setFilters] = useState({
    difficulty: "all",
    tags: "all",
    status: "all",
    search: "",
  });
  const [userStats, setUserStats] = useState({
    easy: 0,
    medium: 0,
    hard: 0,
    total: 0,
  });
  const [currentDate, setCurrentDate] = useState(new Date());
  const [activityData, setActivityData] = useState({});
  const [problemOfTheDay, setProblemOfTheDay] = useState(null);
  const [potdSubmissionStatus, setPotdSubmissionStatus] = useState(false);
  const [loadingPotd, setLoadingPotd] = useState(false);
  const [refreshingPotd, setRefreshingPotd] = useState(false);
  const [potdProblems, setPotdProblems] = useState({});
  const [potdSubmissionHistory, setPotdSubmissionHistory] = useState([]);
  const [loadingPotdHistory, setLoadingPotdHistory] = useState(false);

  const problemsPerPage = 10;
  const dispatch = useDispatch();
  const lastProblemElementRef = useRef();

  const toLocalDateString = useCallback((date) => {
    if (!date) return "";
    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    );
    return localDate.toISOString().split("T")[0];
  }, []);

  const getTodayDateString = useCallback(() => {
    return toLocalDateString(new Date());
  }, [toLocalDateString]);

  // Initial data fetch
  useEffect(() => {
    dispatch(fetchProblems({ page: 1, limit: problemsPerPage }));
    if (user) {
      dispatch(fetchSolvedProblems());
    }
  }, [user, dispatch, problemsPerPage]);

  useEffect(() => {
    if (problemsLoading || !hasMore || isFetchingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          hasMore &&
          !problemsLoading &&
          !isFetchingMore
        ) {
          dispatch(
            fetchProblems({
              page: reduxCurrentPage + 1,
              limit: problemsPerPage,
            })
          );
        }
      },
      {
        threshold: 0.1,
        rootMargin: "100px",
      }
    );

    const currentObserver = observer;
    if (lastProblemElementRef.current) {
      currentObserver.observe(lastProblemElementRef.current);
    }

    return () => {
      if (lastProblemElementRef.current) {
        currentObserver.unobserve(lastProblemElementRef.current);
      }
    };
  }, [
    problemsLoading,
    hasMore,
    reduxCurrentPage,
    dispatch,
    isFetchingMore,
    problemsPerPage,
  ]);

  const fetchPotdSubmissionHistory = useCallback(async () => {
    if (!user) return;

    try {
      setLoadingPotdHistory(true);
      const response = await axiosClient.get("/potd/submission-history");
      if (response.data.success) {
        setPotdSubmissionHistory(response.data?.potdSolved || []);
      }
    } catch (error) {
      console.error("Error fetching POTD submission history:", error);
      setPotdSubmissionHistory([]);
    } finally {
      setLoadingPotdHistory(false);
    }
  }, [user]);

  useEffect(() => {
    fetchPotdSubmissionHistory();
  }, [fetchPotdSubmissionHistory]);

  useEffect(() => {
    const fetchProblemOfTheDay = async () => {
      try {
        setLoadingPotd(true);
        const response = await axiosClient.get("/potd/check");
        if (response.data.success) {
          setProblemOfTheDay(response.data?.potd?.problemId || {});
        }
      } catch (error) {
        console.error("Error fetching problem of the day:", error);
      } finally {
        setLoadingPotd(false);
      }
    };

    fetchProblemOfTheDay();
  }, []);

  const calculatePotdStatus = useCallback(() => {
    if (!user || !problemOfTheDay?._id) {
      return false;
    }

    const today = getTodayDateString();

    const isTodayPotdSolved = potdSubmissionHistory.some((submission) => {
      if (!submission.solvedAt || !submission.problemId) return false;
      const submissionDate = toLocalDateString(new Date(submission.solvedAt));
      return (
        submissionDate === today && submission.problemId === problemOfTheDay._id
      );
    });
    return isTodayPotdSolved;
  }, [
    user,
    problemOfTheDay,
    potdSubmissionHistory,
    getTodayDateString,
    toLocalDateString,
  ]);

  useEffect(() => {
    if (user && problemOfTheDay && potdSubmissionHistory.length > 0) {
      const newStatus = calculatePotdStatus();
      setPotdSubmissionStatus(newStatus);
    }
  }, [potdSubmissionHistory, problemOfTheDay, user, calculatePotdStatus]);

  const refreshAllData = useCallback(async () => {
    try {
      setRefreshingPotd(true);
      await fetchPotdSubmissionHistory();
      await dispatch(fetchSolvedProblems());
    } catch (error) {
      console.error("Error refreshing all data:", error);
    } finally {
      setRefreshingPotd(false);
    }
  }, [fetchPotdSubmissionHistory, dispatch]);

  const handleProblemOfTheDayClick = () => {
    if (problemOfTheDay) {
      const checkSubmission = async () => {
        await new Promise((resolve) => setTimeout(resolve, 3000));
        await refreshAllData();
      };
      checkSubmission();
      const handleVisibilityChange = () => {
        if (document.visibilityState === "visible") {
          refreshAllData();
          document.removeEventListener(
            "visibilitychange",
            handleVisibilityChange
          );
        }
      };
      document.addEventListener("visibilitychange", handleVisibilityChange);
      setTimeout(() => {
        document.removeEventListener(
          "visibilitychange",
          handleVisibilityChange
        );
      }, 30000);
      window.open(`/problem/${problemOfTheDay._id}`, "_blank");
    }
  };

  useEffect(() => {
    const processActivityData = () => {
      const activityMap = {};
      const potdProblemMap = {};

      if (potdSubmissionHistory && potdSubmissionHistory.length > 0) {
        potdSubmissionHistory.forEach((potd) => {
          if (potd.solvedAt && potd.problemId) {
            const utcDate = new Date(potd.solvedAt);
            const submissionDate = toLocalDateString(utcDate);

            if (!activityMap[submissionDate]) {
              activityMap[submissionDate] = 1;
            }

            if (!potdProblemMap[submissionDate]) {
              potdProblemMap[submissionDate] = [];
            }

            const problem = problems.find((p) => p._id === potd.problemId);
            if (problem) {
              const isAlreadyAdded = potdProblemMap[submissionDate].some(
                (p) => p.problemId === potd.problemId
              );

              if (!isAlreadyAdded) {
                potdProblemMap[submissionDate].push({
                  title: problem.title,
                  difficulty: problem.difficulty,
                  solvedAt: potd.solvedAt,
                  problemId: potd.problemId,
                });
              }
            } else {
              const isAlreadyAdded = potdProblemMap[submissionDate].some(
                (p) => p.problemId === potd.problemId
              );

              if (!isAlreadyAdded) {
                potdProblemMap[submissionDate].push({
                  title: "POTD Problem",
                  difficulty: "Unknown",
                  solvedAt: potd.solvedAt,
                  problemId: potd.problemId,
                });
              }
            }
          }
        });
      }
      setActivityData(activityMap);
      setPotdProblems(potdProblemMap);
    };

    processActivityData();
  }, [potdSubmissionHistory, problems, toLocalDateString]);

  const currentMonthStats = useMemo(() => {
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    const monthActivity = Object.keys(activityData).filter((date) => {
      const activityDate = new Date(date);
      return (
        activityDate.getMonth() === currentMonth &&
        activityDate.getFullYear() === currentYear &&
        activityData[date] > 0
      );
    });

    let currentStreak = 0;
    let checkDate = new Date();

    while (true) {
      const dateStr = toLocalDateString(checkDate);
      if (activityData[dateStr] > 0) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    return {
      activeDays: monthActivity.length,
      totalSubmissions: monthActivity.length,
      currentStreak,
      completionRate: Math.round(
        (monthActivity.length /
          new Date(currentYear, currentMonth + 1, 0).getDate()) *
          100
      ),
    };
  }, [activityData, currentDate, toLocalDateString]);

  useEffect(() => {
    if (problems?.length > 0 && solvedProblems?.length > 0) {
      const easySolved = problems.filter(
        (problem) =>
          problem.difficulty?.toLowerCase() === "easy" &&
          solvedProblems.some(
            (sp) => sp._id.toString() === problem._id.toString()
          )
      ).length;

      const mediumSolved = problems.filter(
        (problem) =>
          problem.difficulty?.toLowerCase() === "medium" &&
          solvedProblems.some(
            (sp) => sp._id.toString() === problem._id.toString()
          )
      ).length;

      const hardSolved = problems.filter(
        (problem) =>
          problem.difficulty?.toLowerCase() === "hard" &&
          solvedProblems.some(
            (sp) => sp._id.toString() === problem._id.toString()
          )
      ).length;

      setUserStats({
        easy: easySolved,
        medium: mediumSolved,
        hard: hardSolved,
        total: easySolved + mediumSolved + hardSolved,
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

  const filteredProblems = useMemo(() => {
    return problems.filter((problem) => {
      const difficultyMatch =
        filters.difficulty === "all" ||
        problem.difficulty?.toLowerCase() === filters.difficulty.toLowerCase();

      const tagsMatch =
        filters.tags === "all" ||
        (problem.tags && problem.tags.some((tag) => tag === filters.tags));

      const searchMatch =
        filters.search === "" ||
        problem.title?.toLowerCase().includes(filters.search.toLowerCase());

      let statusMatch = true;
      if (filters.status !== "all") {
        const isSolved = solvedProblems.some((sp) => sp._id === problem._id);
        if (filters.status === "solved") {
          statusMatch = isSolved;
        } else if (filters.status === "todo") {
          statusMatch = !isSolved;
        }
      }

      return difficultyMatch && tagsMatch && statusMatch && searchMatch;
    });
  }, [problems, solvedProblems, filters]);

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: value,
    }));
  };

  const navigateMonth = (direction) => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const allTags = [
    ...new Set(problems.flatMap((problem) => problem.tags || [])),
  ];

  const isLoading = problemsLoading && problems.length === 0;
  const hasError = problemsError && problems.length === 0;

  if (isLoading) {
    return <LoadingState />;
  }

  if (hasError) {
    return (
      <ErrorState
        error={problemsError}
        onRetry={() => {
          dispatch(clearError());
          dispatch(fetchProblems({ page: 1, limit: problemsPerPage }));
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <main className="pt-20 pb-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Left Sidebar - Activity Calendar */}
            <div className="lg:col-span-1">
              <ActivityCalendar
                currentDate={currentDate}
                activityData={activityData}
                potdProblems={potdProblems}
                currentMonthStats={currentMonthStats}
                onNavigateMonth={navigateMonth}
                onGoToToday={goToToday}
                toLocalDateString={toLocalDateString}
                getTodayDateString={getTodayDateString}
              />
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3 space-y-4">
              {/* Problem of the Day */}
              <ProblemOfTheDay
                problemOfTheDay={problemOfTheDay}
                loadingPotd={loadingPotd}
                refreshingPotd={refreshingPotd}
                potdSubmissionStatus={potdSubmissionStatus}
                onRefreshPotdStatus={refreshAllData}
                onProblemOfTheDayClick={handleProblemOfTheDayClick}
                onRefreshUserData={refreshAllData}
              />

              {/* Problems Filter */}
              <div className="bg-slate-800 rounded-xl border border-slate-700">
                <div className="flex justify-between items-center px-6 py-4 border-b border-slate-700">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg">
                      <Code className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-lg font-semibold text-white">
                      Problems Filter
                    </h2>
                  </div>

                  <div className="text-sm text-slate-300 bg-slate-700 px-3 py-1 rounded-lg border border-slate-600">
                    {userStats.total}/{filteredProblems.length} Solved
                  </div>
                </div>

                <div className="px-6 py-5">
                  <ProblemsFilter
                    filters={filters}
                    onFilterChange={handleFilterChange}
                    allTags={allTags}
                  />
                </div>
              </div>

              {/* Problems Table */}
              <ProblemsTable
                problems={filteredProblems}
                solvedProblems={solvedProblems}
                totalProblems={filteredProblems.length}
                loadingMore={isFetchingMore}
                hasMore={hasMore}
                lastProblemElementRef={lastProblemElementRef}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Problems;
