import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  chatHistory: [
    { role: 'assistant', content: 'Hello! I am your AI CRM Assistant. Speak or type your meeting details here, and I will extract and prepare the CRM form for you automatically!' }
  ],
  extractedEntities: null,
  confidenceScore: 0.0,
  detectedIntent: 'general_chat',
  loading: false,
  error: null,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    addMessage(state, action) {
      state.chatHistory.push(action.payload);
    },
    chatStart(state) {
      state.loading = true;
      state.error = null;
    },
    chatSuccess(state, action) {
      state.loading = false;
      state.chatHistory.push({ role: 'assistant', content: action.payload.reply });
      state.extractedEntities = action.payload.extracted_entities;
      state.confidenceScore = action.payload.confidence_score;
      state.detectedIntent = action.payload.intent;
    },
    chatFailure(state, action) {
      state.loading = false;
      state.error = action.payload;
    },
    clearExtraction(state) {
      state.extractedEntities = null;
      state.confidenceScore = 0.0;
      state.detectedIntent = 'general_chat';
    },
    resetChat(state) {
      return initialState;
    }
  },
});

export const {
  addMessage,
  chatStart,
  chatSuccess,
  chatFailure,
  clearExtraction,
  resetChat
} = chatSlice.actions;

export default chatSlice.reducer;
