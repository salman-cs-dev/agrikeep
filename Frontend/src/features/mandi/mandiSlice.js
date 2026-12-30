import { createSlice } from '@reduxjs/toolkit'

// Fallback values shown until the backend mandi rates fetch resolves
// (or if a crop has no rate recorded in the database yet).
const initialState = {
  unit: '40kg',
  lastUpdated: null,
  lastUpdatedMinutesAgo: 5,
  crops: [
    {
      id: 'wheat',
      icon: 'wheat',
      price: 4350,
      min: 4180,
      max: 4420,
      cities: [],
    },
    {
      id: 'cotton',
      icon: 'cotton',
      price: 9100,
      min: 8950,
      max: 9210,
      cities: [],
    },
    {
      id: 'basmatiRice',
      icon: 'rice',
      price: 14200,
      min: 13950,
      max: 14400,
      cities: [],
    },
    {
      id: 'maize',
      icon: 'maize',
      price: 3150,
      min: 3080,
      max: 3200,
      cities: [],
    },
  ],
}

const mandiSlice = createSlice({
  name: 'mandi',
  initialState,
  reducers: {
    setMandiRates(state, action) {
      Object.assign(state, action.payload)
    },
  },
})

export const { setMandiRates } = mandiSlice.actions
export default mandiSlice.reducer
