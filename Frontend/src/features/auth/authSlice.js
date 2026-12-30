import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  user: null,
  isAuthenticated: false,
  isInitializing: true,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action) {
      state.user = action.payload.user
      state.isAuthenticated = true
      state.isInitializing = false
    },
    logout(state) {
      state.user = null
      state.isAuthenticated = false
      state.isInitializing = false
    },
    finishInitializing(state) {
      state.isInitializing = false
    },
  },
})

export const { setCredentials, logout, finishInitializing } = authSlice.actions
export default authSlice.reducer
