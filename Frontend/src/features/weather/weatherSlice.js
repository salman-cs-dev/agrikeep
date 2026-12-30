import { createSlice } from '@reduxjs/toolkit'

// Fallback values shown until the backend weather fetch resolves
// (or when the user hasn't set a location yet).
const initialState = {
  temperature: 24,
  feelsLike: 12,
  humidity: 42.5,
  windSpeedKmh: 5,
}

const weatherSlice = createSlice({
  name: 'weather',
  initialState,
  reducers: {
    setWeather(state, action) {
      Object.assign(state, action.payload)
    },
  },
})

export const { setWeather } = weatherSlice.actions
export default weatherSlice.reducer
