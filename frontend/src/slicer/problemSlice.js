import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosClient from "../utils/axiosClient";

export const fetchProblems = createAsyncThunk(
  "problems/fetchAll",
  async ({ page = 1, limit = 10 }, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.get("/problem/get-all", {
        params: {
          page,
          limit
        }
      });
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const fetchProblemById = createAsyncThunk(
  "problems/fetchById",
  async (problemId, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.get(`/problem/get-by/${problemId}`);
      return data.problem;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const fetchSolvedProblems = createAsyncThunk(
  "problems/fetchSolved",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.get("/problem/solved-by-user");
      return data.problems;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const problemSlice = createSlice({
  name: "problems",
  initialState: {
    problems: [],
    currentProblem: null,
    solvedProblems: [],
    loading: false,
    error: null,
    operationLoading: false,
    operationError: null,
    currentPage: 0,
    totalPages: 0,
    totalProblems: 0,
    hasMore: false,
    isFetchingMore: false,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
      state.operationError = null;
    },
    clearSolvedProblems: (state) => {
      state.solvedProblems = [];
    },
    resetProblems: (state) => {
      state.problems = [];
      state.currentPage = 0;
      state.totalPages = 0;
      state.totalProblems = 0;
      state.hasMore = false;
      state.isFetchingMore = false;
    },
    setFetchingMore: (state, action) => {
      state.isFetchingMore = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Problems
      .addCase(fetchProblems.pending, (state, action) => {
        const { page = 1 } = action.meta.arg;
        if (page === 1) {
          state.loading = true;
          state.problems = [];
        } else {
          state.isFetchingMore = true;
        }
        state.error = null;
      })
      .addCase(fetchProblems.fulfilled, (state, action) => {
        state.loading = false;
        state.isFetchingMore = false;
        
        const { page, problems, totalPages, totalProblems, hasMore } = action.payload;
        
        if (page === 1) {
          state.problems = problems || [];
        } else {
          // Append new problems and remove duplicates
          const existingIds = new Set(state.problems.map(p => p._id));
          const newProblems = (problems || []).filter(p => !existingIds.has(p._id));
          state.problems = [...state.problems, ...newProblems];
        }
        
        state.currentPage = page;
        state.totalPages = totalPages || 0;
        state.totalProblems = totalProblems || 0;
        state.hasMore = hasMore !== undefined ? hasMore : (page < totalPages);
        state.error = null;
      })
      .addCase(fetchProblems.rejected, (state, action) => {
        state.loading = false;
        state.isFetchingMore = false;
        state.error = action.payload || "Failed to fetch problems";
      })
      
      // Fetch Problem By ID
      .addCase(fetchProblemById.pending, (state) => {
        state.operationLoading = true;
        state.operationError = null;
      })
      .addCase(fetchProblemById.fulfilled, (state, action) => {
        state.operationLoading = false;
        state.currentProblem = action.payload;
      })
      .addCase(fetchProblemById.rejected, (state, action) => {
        state.operationLoading = false;
        state.operationError = action.payload || "Failed to fetch problem";
      })
      
      // Fetch Solved Problems
      .addCase(fetchSolvedProblems.pending, (state) => {
        state.operationLoading = true;
        state.operationError = null;
      })
      .addCase(fetchSolvedProblems.fulfilled, (state, action) => {
        state.operationLoading = false;
        state.solvedProblems = action.payload;
      })
      .addCase(fetchSolvedProblems.rejected, (state, action) => {
        state.operationLoading = false;
        state.operationError = action.payload || "Failed to fetch solved problems";
      });
  },
});

export const { clearError, clearSolvedProblems, resetProblems, setFetchingMore } = problemSlice.actions;
export default problemSlice.reducer;