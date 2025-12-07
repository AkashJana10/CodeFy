import { useState, useEffect } from "react";
import ProblemList from "./ProblemList";
import ProblemForm from "./ProblemForm";
import { problemAPI } from "../../api/api";
import axiosClient from "../../utils/axiosClient";
import AdminHeader from "./components/AdminHeader";
import StatsCards from "./components/StatsCards";
import MessageAlerts from "./components/MessageAlerts";
import BackButton from "./components/BackButton";
import TagFilter from "./components/TagFilter";

const AdminPanel = () => {
  const [problems, setProblems] = useState([]);
  const [filteredProblems, setFilteredProblems] = useState([]);
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [stats, setStats] = useState({
    total: 0,
    easy: 0,
    medium: 0,
    hard: 0,
  });
  const [videosMap, setVideosMap] = useState({});
  const [selectedTags, setSelectedTags] = useState([]);
  const [availableTags, setAvailableTags] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [addingPOTD, setAddingPOTD] = useState(null); // Add loading state for POTD

  // Available tags for filtering
  const allTags = [
    "array",
    "math",
    "string",
    "linkedList",
    "stack",
    "queue",
    "dp",
    "graph",
    "tree",
    "map",
    "heap",
    "trie",
    "segmentTree",
    "bitMagic",
    "hash-table",
    "two-pointers",
    "binary-search",
    "sorting",
    "recursion",
    "backtracking",
    "sliding-window",
  ];

  useEffect(() => {
    fetchProblems();
  }, []);

  useEffect(() => {
    calculateStats();
    extractAvailableTags();
    filterProblems();
  }, [problems, selectedTags, searchTerm]);

  useEffect(() => {
    if (problems.length > 0) {
      fetchVideosForProblems();
    }
  }, [problems]);

  const calculateStats = () => {
    const total = problems.length;
    const easy = problems.filter((p) => p.difficulty === "easy").length;
    const medium = problems.filter((p) => p.difficulty === "medium").length;
    const hard = problems.filter((p) => p.difficulty === "hard").length;

    setStats({ total, easy, medium, hard });
  };

  const extractAvailableTags = () => {
    const tagsSet = new Set();
    problems.forEach((problem) => {
      if (problem.tags && Array.isArray(problem.tags)) {
        problem.tags.forEach((tag) => tagsSet.add(tag));
      }
    });
    setAvailableTags(Array.from(tagsSet));
  };

  const filterProblems = () => {
    let filtered = problems;

    if (searchTerm) {
      filtered = filtered.filter(
        (problem) =>
          problem.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          problem.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by selected tags
    if (selectedTags.length > 0) {
      filtered = filtered.filter(
        (problem) =>
          problem.tags && problem.tags.some((tag) => selectedTags.includes(tag))
      );
    }

    setFilteredProblems(filtered);
  };

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const showMessage = (message, type = "error") => {
    if (type === "success") {
      setSuccess(message);
      setError("");
    } else {
      setError(message);
      setSuccess("");
    }

    setTimeout(() => {
      if (type === "success") setSuccess("");
      else setError("");
    }, 5000);
  };

  const fetchProblems = async () => {
    try {
      setLoading(true);
      clearMessages();
      const data = await problemAPI.getAllProblems();
      setProblems(data || []);
    } catch (error) {
      showMessage(error.message || "Failed to fetch problems");
      setProblems([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchVideosForProblems = async () => {
    try {
      const videoPromises = problems.map(async (problem) => {
        try {
          const response = await axiosClient.get(`/video/show/${problem._id}`);
          if (response.data.success && response.data.video) {
            return { problemId: problem._id, video: response.data.video };
          }
          return null;
        } catch (error) {
          console.error(
            `Error fetching video for problem ${problem._id}:`,
            error
          );
          return null;
        }
      });
      const videoResults = await Promise.all(videoPromises);
      const newVideosMap = {};
      videoResults.forEach((result) => {
        if (result && result.video) {
          newVideosMap[result.problemId] = result.video;
        }
      });
      setVideosMap(newVideosMap);
    } catch (error) {
      console.error("Error fetching videos:", error);
    }
  };

  const handleCreateProblem = () => {
    setSelectedProblem(null);
    setShowForm(true);
    clearMessages();
  };

  const handleEditProblem = (problem) => {
    setSelectedProblem(problem);
    setShowForm(true);
    clearMessages();
  };

  const handleDeleteProblem = async (problemId) => {
    if (window.confirm("Are you sure you want to delete this problem?")) {
      try {
        clearMessages();
        await problemAPI.deleteProblem(problemId);
        setProblems((prev) => prev.filter((p) => p._id !== problemId));

        // Also remove from videos map
        setVideosMap((prev) => {
          const newMap = { ...prev };
          delete newMap[problemId];
          return newMap;
        });

        showMessage("Problem deleted successfully!", "success");
      } catch (error) {
        showMessage(error.message || "Failed to delete problem");
      }
    }
  };

  const handleVideoDelete = async (problemId) => {
    try {
      clearMessages();
      const response = await axiosClient.delete(`/video/delete/${problemId}`);

      if (!response.data.success) {
        throw new Error(response.data.message || "Failed to delete video");
      }

      setVideosMap((prev) => {
        const newMap = { ...prev };
        delete newMap[problemId];
        return newMap;
      });

      showMessage("Video deleted successfully!", "success");
    } catch (error) {
      console.error("Error deleting video:", error);
      showMessage(error.message || "Failed to delete video");
      throw error;
    }
  };

  const handleFormSubmit = async (problemData) => {
    try {
      clearMessages();
      let result;

      if (selectedProblem) {
        result = await problemAPI.updateProblem(
          selectedProblem._id,
          problemData
        );
        setProblems((prev) =>
          prev.map((p) => (p._id === selectedProblem._id ? result : p))
        );
        showMessage("Problem updated successfully!", "success");
      } else {
        result = await problemAPI.createProblem(problemData);
        setProblems((prev) => [result, ...prev]);
        showMessage("Problem created successfully!", "success");
      }

      setShowForm(false);
      setSelectedProblem(null);
    } catch (error) {
      showMessage(error.message || "Failed to save problem");
      throw error;
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setSelectedProblem(null);
    clearMessages();
  };

  const refreshProblems = async () => {
    await fetchProblems();
  };

  const handleTagFilter = (tags) => {
    setSelectedTags(tags);
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const clearFilters = () => {
    setSelectedTags([]);
    setSearchTerm("");
  };

  const handleAddPOTD = async (problemId) => {
    try {
      setAddingPOTD(problemId);
      clearMessages();
      const response = await axiosClient.post(`/potd/create/${problemId}`);

      if (response.data.success) {
        showMessage(
          response.data.message || "Problem set as POTD successfully!",
          "success"
        );
      } else {
        throw new Error(response.data.message || "Failed to set POTD");
      }
    } catch (error) {
      console.error("Error setting POTD:", error);
      let errorMessage = "Failed to set POTD. Please try again.";
      if (error.response) {
        errorMessage = error.response.data?.message || `Error: ${error.response.status}`;
      } 
      showMessage(errorMessage);
    } finally {
      setAddingPOTD(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
      <AdminHeader
        showForm={showForm}
        onCreateProblem={handleCreateProblem}
        onSearch={handleSearch}
        searchTerm={searchTerm}
      />

      {!showForm && (
        <>
          <StatsCards
            stats={stats}
            videosMap={videosMap}
            filteredCount={filteredProblems.length}
            activeFilters={selectedTags.length > 0 || searchTerm.length > 0}
          />

          <TagFilter
            availableTags={availableTags}
            allTags={allTags}
            selectedTags={selectedTags}
            onTagFilter={handleTagFilter}
            onClearFilters={clearFilters}
            hasActiveFilters={selectedTags.length > 0 || searchTerm.length > 0}
          />
        </>
      )}

      <MessageAlerts error={error} success={success} />

      <main className="max-w-9xl mx-auto px-6 py-4">
        {showForm ? (
          <ProblemForm
            problem={selectedProblem}
            onSubmit={handleFormSubmit}
            onCancel={handleCancel}
            allTags={allTags}
          />
        ) : (
          <ProblemList
            problems={filteredProblems}
            onEdit={handleEditProblem}
            onDelete={handleDeleteProblem}
            loading={loading}
            refreshProblems={refreshProblems}
            onVideoDelete={handleVideoDelete}
            videosMap={videosMap}
            searchTerm={searchTerm}
            selectedTags={selectedTags}
            onAddPOTD={handleAddPOTD}
            addingPOTD={addingPOTD} // Pass the loading state to ProblemList
          />
        )}
      </main>

      {showForm && <BackButton onCancel={handleCancel} />}
    </div>
  );
};

export default AdminPanel;