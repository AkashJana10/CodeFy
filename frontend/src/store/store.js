import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../slicer/authSlice.js";
import problemReducer from "../slicer/problemSlice.js";
import paymentReducer from "../slicer/paymentSlice.js"
const store = configureStore({
  reducer: {
    auth: authReducer,
    problems: problemReducer,
    payment:paymentReducer
  },
});

export default store;
