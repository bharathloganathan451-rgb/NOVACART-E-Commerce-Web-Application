import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { authService } from '../../services/api';

const storedUser = (() => {
  try {
    const raw = localStorage.getItem('novacart_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
})();

export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    const token = localStorage.getItem('novacart_token');
    if (!token) return null;
    try {
      const res = await authService.getMe();
      return res.data.user;
    } catch (error) {
      localStorage.removeItem('novacart_token');
      localStorage.removeItem('novacart_user');
      return rejectWithValue(error.message);
    }
  }
);

export const loginThunk = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const res = await authService.login(credentials);
      localStorage.setItem('novacart_token', res.data.token);
      localStorage.setItem('novacart_user', JSON.stringify(res.data.user));
      return res.data.user;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const registerThunk = createAsyncThunk(
  'auth/register',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await authService.register(payload);
      localStorage.setItem('novacart_token', res.data.token);
      localStorage.setItem('novacart_user', JSON.stringify(res.data.user));
      return res.data.user;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const logoutThunk = createAsyncThunk('auth/logout', async () => {
  try {
    await authService.logout();
  } catch {
    // Clear local session even if server request fails
  }
  localStorage.removeItem('novacart_token');
  localStorage.removeItem('novacart_user');
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: storedUser,
    isAuthenticated: Boolean(storedUser && localStorage.getItem('novacart_token')),
    loading: false,
    initialized: !localStorage.getItem('novacart_token'),
    error: null,
  },
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
      state.isAuthenticated = Boolean(action.payload);
      if (action.payload) {
        localStorage.setItem('novacart_user', JSON.stringify(action.payload));
      }
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.user = action.payload;
        state.isAuthenticated = Boolean(action.payload);
        if (action.payload) {
          localStorage.setItem('novacart_user', JSON.stringify(action.payload));
        }
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.loading = false;
        state.initialized = true;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(loginThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(registerThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(registerThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      });
  },
});

export const { setUser, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
