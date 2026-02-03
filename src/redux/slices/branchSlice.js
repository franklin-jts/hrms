import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { getBranchList, createBranch } from "../../services/config";
import { config } from "../../services/configHeader";

const baseUrl = process.env.REACT_APP_BASE_URI;

let initialState = {
  brnLoading: false,
  brnSuccess: false,
  brnError: false,
  brnMessage: null,

  brnGetLoading: false,
  brnGetSuccess: false,
  brnGetError: false,
  brnGetMessage: null,
  brnGetData: null,
};

const user = JSON.parse(localStorage.getItem("user_data")) || {};
const userId = user?.user_id;
const accountType = user?.account_type;

export const fetchBranchData = createAsyncThunk("fetchBranchData", async () => {
  try {
    const response = await axios.get(`${baseUrl}${getBranchList}${userId}`, config);
    return response;
  } catch (error) {
    if (!navigator.onLine) {
      return {
        data: {
          data: [],
          message: "No Internet Connection Found",
          success: false,
        }
      };
    } else {
      // Return a consistent error structure
      return {
        data: {
          data: [],
          message: error.response?.data?.message || error.message || "Failed to fetch branches",
          success: false,
        }
      };
    }
  }
});

export const saveBranch = createAsyncThunk("saveBranch", async (data) => {
  const result = {
    data: {
      message: "Sorry, you can only view the data, not create it.",
      data: [],
      success: false,
    },
  };

  if (parseInt(accountType) === 2) {
    return result;
  }

  try {
    const response = await axios.post(`${baseUrl}${createBranch}`, data, config);
    return response;
  } catch (error) {
    if (!navigator.onLine) {
      return {
        data: {
          data: [],
          message: "No Internet Connection Found",
          success: false,
        }
      };
    } else {
      return {
        data: {
          data: [],
          message: error.response?.data?.message || error.message || "Failed to save branch",
          success: false,
        }
      };
    }
  }
});

const branchSlice = createSlice({
  name: "branch",
  initialState,

  reducers: {
    initState: (state) => {
      state.brnLoading = false;
      state.brnSuccess = false;
      state.brnError = false;
      state.brnMessage = null;

      state.brnGetLoading = false;
      state.brnGetSuccess = false;
      state.brnGetError = false;
      state.brnGetMessage = null;
    },
    initBranchState: (state) => {
      state.brnLoading = false;
      state.brnSuccess = false;
      state.brnError = false;
      state.brnMessage = null;

      state.brnGetLoading = false;
      state.brnGetSuccess = false;
      state.brnGetError = false;
      state.brnGetMessage = null;
    },
  },

  extraReducers: (builder) => {
    // Fetch Branch Data
    builder.addCase(fetchBranchData.pending, (state) => {
      state.brnGetLoading = true;
      state.brnGetSuccess = false;
      state.brnGetError = false;
      state.brnGetMessage = null;
      state.brnGetData = null;
    });
    
    builder.addCase(fetchBranchData.fulfilled, (state, action) => {
      state.brnGetLoading = false;
      state.brnGetError = false;
      
      // ✅ SAFE ACCESS: Check if data exists
      const responseData = action.payload?.data || {};
      const message = responseData.message || "Branch data fetched successfully";
      const data = responseData.data || [];
      const success = responseData.success !== false; // Default to true unless explicitly false
      
      state.brnGetSuccess = success;
      state.brnGetMessage = message;
      state.brnGetData = data;
      
      // If not successful, mark as error
      if (!success) {
        state.brnGetError = true;
      }
    });
    
    builder.addCase(fetchBranchData.rejected, (state, action) => {
      state.brnGetLoading = false;
      state.brnGetSuccess = false;
      state.brnGetError = true;
      
      // ✅ SAFE ACCESS: Handle rejected case properly
      const errorPayload = action.payload || {};
      const errorData = errorPayload.data || {};
      
      state.brnGetMessage = errorData.message || 
                           action.error?.message || 
                           "Failed to fetch branches";
      state.brnGetData = null;
    });
    
    // Create Branch
    builder.addCase(saveBranch.pending, (state) => {
      state.brnLoading = true;
      state.brnSuccess = false;
      state.brnError = false;
      state.brnMessage = null;
    });
    
    builder.addCase(saveBranch.fulfilled, (state, action) => {
      state.brnLoading = false;
      
      // ✅ SAFE ACCESS: Check if data exists
      const responseData = action.payload?.data || {};
      const message = responseData.message || "Branch operation completed";
      const success = responseData.success !== false;
      
      // Check account type
      const isAccountType2 = parseInt(accountType) === 2;
      
      state.brnSuccess = isAccountType2 ? false : success;
      state.brnError = isAccountType2 ? true : !success;
      state.brnMessage = message;
    });
    
    builder.addCase(saveBranch.rejected, (state, action) => {
      state.brnLoading = false;
      state.brnSuccess = false;
      state.brnError = true;
      
      // ✅ SAFE ACCESS: Handle rejected case properly
      const errorPayload = action.payload || {};
      const errorData = errorPayload.data || {};
      
      state.brnMessage = errorData.message || 
                        action.error?.message || 
                        "Failed to save branch";
    });
  },
});

export const { initState, initBranchState } = branchSlice.actions;

export default branchSlice.reducer;