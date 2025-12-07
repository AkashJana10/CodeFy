import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosClient from '../utils/axiosClient';

export const checkSubscription = createAsyncThunk(
  'payment/checkSubscription',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosClient.get('/payment/subscription/status');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to check subscription');
    }
  }
);

const paymentSlice = createSlice({
  name: 'payment',
  initialState: {
    subscription: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearSubscription: (state) => {
      state.subscription = null;
      state.error = null;
    },
    setSubscriptionStatus: (state, action) => {
      if (state.subscription) {
        state.subscription.isActive = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkSubscription.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(checkSubscription.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload.success) {
          state.subscription = {
            status: action.payload.status,
            amount: action.payload.amount,
            planType: action.payload.planType,
            isActive: true
          };
        } else {
          state.subscription = {
            status: action.payload.status,
            isActive: false
          };
        }
      })
      .addCase(checkSubscription.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.subscription = {
          status: "error",
          isActive: false
        };
      });
  },
});

export const { clearSubscription, setSubscriptionStatus } = paymentSlice.actions;
export default paymentSlice.reducer;