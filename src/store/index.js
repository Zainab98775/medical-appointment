import { configureStore, createSlice } from "@reduxjs/toolkit";

const adminSlice = createSlice({
  name: "admin",
  initialState: {
    totalUsers: 1200,
    totalDoctors: 85,
    totalAppointments: 3400,
    appointmentsToday: 104,
  },
  reducers: {},
});

export const store = configureStore({
  reducer: {
    admin: adminSlice.reducer,
  },
});
