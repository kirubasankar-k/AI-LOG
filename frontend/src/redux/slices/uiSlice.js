import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  darkMode: localStorage.getItem('darkMode') === 'true',
  sidebarOpen: true,
  notification: null, // { message, severity: 'success' | 'error' | 'info' }
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode;
      localStorage.setItem('darkMode', state.darkMode);
    },
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },
    showNotification(state, action) {
      state.notification = action.payload; // { message, severity }
    },
    hideNotification(state) {
      state.notification = null;
    }
  },
});

export const {
  toggleDarkMode,
  toggleSidebar,
  showNotification,
  hideNotification
} = uiSlice.actions;

export default uiSlice.reducer;
