import { createSlice } from '@reduxjs/toolkit';

const initialForm = {
  hcp_id: '',
  date: new Date().toISOString().split('T')[0],
  time: new Date().toTimeString().split(' ')[0].substring(0, 5),
  interaction_type: 'Meeting',
  topics: '',
  summary: '',
  sentiment: 'Neutral',
  materials: '',
  samples: '',
  outcome: '',
  follow_up: '',
  voice_recording: null,
  attachments: null,
};

const initialState = {
  form: initialForm,
  interactionsList: [],
  selectedInteraction: null,
  totalCount: 0,
  currentPage: 1,
  limit: 10,
  totalPages: 1,
  loading: false,
  error: null,
};

const interactionSlice = createSlice({
  name: 'interaction',
  initialState,
  reducers: {
    setFormField(state, action) {
      const { field, value } = action.payload;
      state.form[field] = value;
    },
    autofillForm(state, action) {
      // Merge entities extracted from AI
      const entities = action.payload;
      Object.keys(entities).forEach((key) => {
        if (entities[key] !== null && entities[key] !== undefined && key in state.form) {
          state.form[key] = entities[key];
        }
      });
    },
    resetForm(state) {
      state.form = initialForm;
    },
    fetchInteractionsStart(state) {
      state.loading = true;
      state.error = null;
    },
    fetchInteractionsSuccess(state, action) {
      state.loading = false;
      state.interactionsList = action.payload.items;
      state.totalCount = action.payload.total;
      state.currentPage = action.payload.page;
      state.totalPages = action.payload.total_pages;
    },
    fetchInteractionsFailure(state, action) {
      state.loading = false;
      state.error = action.payload;
    },
    fetchInteractionDetailStart(state) {
      state.loading = true;
      state.error = null;
    },
    fetchInteractionDetailSuccess(state, action) {
      state.loading = false;
      state.selectedInteraction = action.payload;
    },
    fetchInteractionDetailFailure(state, action) {
      state.loading = false;
      state.error = action.payload;
    },
    saveInteractionStart(state) {
      state.loading = true;
      state.error = null;
    },
    saveInteractionSuccess(state) {
      state.loading = false;
      state.form = initialForm; // Reset form on success
    },
    saveInteractionFailure(state, action) {
      state.loading = false;
      state.error = action.payload;
    },
    clearInteractionError(state) {
      state.error = null;
    }
  },
});

export const {
  setFormField,
  autofillForm,
  resetForm,
  fetchInteractionsStart,
  fetchInteractionsSuccess,
  fetchInteractionsFailure,
  fetchInteractionDetailStart,
  fetchInteractionDetailSuccess,
  fetchInteractionDetailFailure,
  saveInteractionStart,
  saveInteractionSuccess,
  saveInteractionFailure,
  clearInteractionError
} = interactionSlice.actions;

export default interactionSlice.reducer;
