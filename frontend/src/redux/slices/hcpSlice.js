import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  hcpList: [],
  selectedHcp: null,
  filters: {
    search: '',
    specialization: '',
  },
  loading: false,
  error: null,
};

const hcpSlice = createSlice({
  name: 'hcp',
  initialState,
  reducers: {
    fetchHcpsStart(state) {
      state.loading = true;
      state.error = null;
    },
    fetchHcpsSuccess(state, action) {
      state.loading = false;
      state.hcpList = action.payload;
    },
    fetchHcpsFailure(state, action) {
      state.loading = false;
      state.error = action.payload;
    },
    selectHcp(state, action) {
      state.selectedHcp = action.payload;
    },
    setHcpFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetHcpFilters(state) {
      state.filters = { search: '', specialization: '' };
    },
    clearHcpError(state) {
      state.error = null;
    }
  },
});

export const {
  fetchHcpsStart,
  fetchHcpsSuccess,
  fetchHcpsFailure,
  selectHcp,
  setHcpFilters,
  resetHcpFilters,
  clearHcpError
} = hcpSlice.actions;

export default hcpSlice.reducer;
