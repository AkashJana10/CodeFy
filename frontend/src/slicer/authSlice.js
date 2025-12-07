import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosClient from "../utils/axiosClient";

export const signupUser = createAsyncThunk(
  "auth/signup",
  async (userDate, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post("/user/signup", userDate);
      return res.data.user;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message || "Signup failed");
    }
  }
);

export const loginUser = createAsyncThunk(
  "auth/login",
  async (userDate, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post("/user/login", userDate);
      return res.data.user;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message || "Login failed");
    }
  }
);

export const checkAuth = createAsyncThunk(
  "auth/check",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.get("/user/check");
      return data.user;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);
export const logoutUser = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.post("/user/logout");
      return null;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message || "Logout failed");
    }
  }
);

export const loginGoogle = createAsyncThunk(
  "auth/google",
  async (code, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.get(`/user/google?code=${code}`);
      return data.user;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Google login failed"
      );
    }
  }
);

export const loginGithub = createAsyncThunk(
  "auth/github",
  async (code, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.get(`/user/github?code=${code}`);
      return data.user;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message || "Github login failed");
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    isAuthenticated: false,
    loading: false,
    error: null,
  },
  reducers: {
    loginStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    loginSuccess: (state, action) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload;
      state.error = null;
    },
    loginFailure: (state, action) => {
      state.loading = false;
      state.isAuthenticated = false;
      state.user = null;
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(signupUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = !!action.payload;
        state.user = action.payload;
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "something want wrong";
        state.isAuthenticated = false;
        state.user = null;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = !!action.payload;
        state.user = action.payload;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "something want wrong";
        state.isAuthenticated = false;
        state.user = null;
      })
      .addCase(checkAuth.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = !!action.payload;
        state.user = action.payload;
      })
      .addCase(checkAuth.rejected, (state, action) => {
        state.loading = false;
        //state.error = action.payload || "something want wrong";
        state.isAuthenticated = false;
        state.user = null;
      })
      .addCase(logoutUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.error = null;
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        sessionStorage.clear();
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "something want wrong";
        state.isAuthenticated = false;
        state.user = null;
      })
      .addCase(loginGoogle.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginGoogle.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = !!action.payload;
        state.user = action.payload;
      })
      .addCase(loginGoogle.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "something google login failed";
        state.isAuthenticated = false;
        state.user = null;
      })
      .addCase(loginGithub.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginGithub.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = !!action.payload;
        state.user = action.payload;
      })
      .addCase(loginGithub.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "GitHub login failed";
        state.isAuthenticated = false;
        state.user = null;
      });
  },
});

// Export all the actions including clearError
export const {
  loginStart,
  loginSuccess,
  loginFailure,
  clearError, // Make sure this is exported
} = authSlice.actions;

export default authSlice.reducer;
