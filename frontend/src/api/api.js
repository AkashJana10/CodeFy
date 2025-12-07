import axiosClient from "../utils/axiosClient";

export const problemAPI = {
  // Get all problems
  getAllProblems: async () => {
    try {
      const response = await axiosClient.get("/problem/all-problem");
      return response.data.problems;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to fetch problems"
      );
    }
  },

  // Get problem by ID
  getProblemById: async (id) => {
    try {
      const response = await axiosClient.get(`/problem/get-by/${id}`);
      return response.data.problem;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to fetch problem"
      );
    }
  },

  // Create new problem
  createProblem: async (problemData) => {
    try {
      const response = await axiosClient.post("/problem/create", problemData, {
        withCredentials: true,
      });
      console.log(response);
      return response.data?.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to create problem"
      );
    }
  },

  // Update problem
  updateProblem: async (id, problemData) => {
    try {
      const response = await axiosClient.put(
        `/problem/update/${id}`,
        problemData
      );
      return response.data?.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to update problem"
      );
    }
  },

  // Delete problem
  deleteProblem: async (id) => {
    try {
      const response = await axiosClient.delete(`/problem/delete/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to delete problem"
      );
    }
  },
};
