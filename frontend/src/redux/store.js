import { configureStore } from "@reduxjs/toolkit";

import themeReducer from "./themeSlice";
import authReducer from "./authSlice";
import settingsReducer from "./settingsSlice";

export const store = configureStore({
  reducer: {
    theme: themeReducer,
    auth: authReducer,
    settings: settingsReducer,
  },
});
