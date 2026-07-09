import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import interactionReducer from './slices/interactionSlice';
import hcpReducer from './slices/hcpSlice';
import chatReducer from './slices/chatSlice';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    interaction: interactionReducer,
    hcp: hcpReducer,
    chat: chatReducer,
    ui: uiReducer,
  },
});
