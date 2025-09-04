import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  currentUser: null,
  error: null,
}

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    signInSuccess: (state, action) => {
        state.currentUser=action.payload;
        state.error = null;
    },

    signInFailure: (state,action) => {
        state.currentUser = null;
        state.error = action.payload;
    },
    
   
  },
})

// Action creators are generated for each case reducer function
export const { signInSuccess,signInFailure } = userSlice.actions

export default userSlice.reducer