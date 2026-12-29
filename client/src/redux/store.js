import { createSlice, configureStore } from "@reduxjs/toolkit";

const storedUserId = localStorage.getItem("userId");
const storedUsername = localStorage.getItem("username");
const storedEmail = localStorage.getItem("userEmail");
const storedDarkMode = localStorage.getItem("darkMode") === "true";

const authSlice = createSlice({
  name: "auth",
  initialState: {
    isLogin: Boolean(storedUserId),
    user: storedUserId
      ? {
          _id: storedUserId,
          username: storedUsername || "User",
          email: storedEmail || "",
        }
      : null,
    darkMode: storedDarkMode,
  },
  reducers: {
    login(state, action) {
      state.isLogin = true;
      if (action.payload) {
        state.user = action.payload;
        localStorage.setItem("userId", action.payload._id);
        if (action.payload.username) {
          localStorage.setItem("username", action.payload.username);
        }
        if (action.payload.email) {
          localStorage.setItem("userEmail", action.payload.email);
        }
      }
    },
    logout(state) {
      state.isLogin = false;
      state.user = null;
      localStorage.removeItem("userId");
      localStorage.removeItem("username");
      localStorage.removeItem("userEmail");
    },
    toggleTheme(state) {
      state.darkMode = !state.darkMode;
      localStorage.setItem("darkMode", String(state.darkMode));
    },
  },
});

export const authActions = authSlice.actions;

export const store = configureStore({
  reducer: authSlice.reducer,
});
