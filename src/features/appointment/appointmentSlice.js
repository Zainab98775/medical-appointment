import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  appointments: [],
  selectedDoctor: null,
  selectedDate: null,
  selectedTime: null,
  loading: false,
  error: null,
};

const appointmentSlice = createSlice({
  name: 'appointment',
  initialState,
  reducers: {
    setSelectedDoctor: (state, action) => {
      state.selectedDoctor = action.payload;
    },
    setSelectedDate: (state, action) => {
      state.selectedDate = action.payload;
    },
    setSelectedTime: (state, action) => {
      state.selectedTime = action.payload;
    },
    addAppointment: (state, action) => {
      state.appointments.push(action.payload);
    },
    setAppointments: (state, action) => {
      state.appointments = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    clearSelection: (state) => {
      state.selectedDoctor = null;
      state.selectedDate = null;
      state.selectedTime = null;
    },
  },
});

export const {
  setSelectedDoctor,
  setSelectedDate,
  setSelectedTime,
  addAppointment,
  setAppointments,
  setLoading,
  setError,
  clearSelection,
} = appointmentSlice.actions;
export default appointmentSlice.reducer;

