import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { config } from "../../services/configHeader";

const baseUrl = process.env.REACT_APP_BASE_URI;

const user = JSON.parse(localStorage.getItem("user_data")) || {};

const accountType = user?.account_type;

const initialState = {
    tdsLoading: false,
    tdsSuccess: false,
    tdsError: false,
    tdsMessage: null,
    tdsData: null,

    tdsStatusLoading: false,
    tdsStatusSuccess: false,
    tdsStatusError: false,
    tdsStatusMessage: null,
    tdsStatusData: null,
    // Tds all data in one place
    tdsAllLoading: false,
    tdsAllSuccess: false,
    tdsAllError: false,
    tdsAllMessage: null,
    tdsAllData: null,
    // Employee payroll records
    tdsEmpListLoading: false,
    tdsEmpListSuccess: false,
    tdsEmpListError: false,
    tdsEmpListMessage: null,
    tdsEmpListData: null,
    // Tds Declaration List
    tdsDeclLoading: false,
    tdsDeclSuccess: false,
    tdsDeclError: false,
    tdsDeclMessage: null,
    tdsDeclData: null,

    tdsGenLoading: false,
    tdsGenSuccess: false,
    tdsGenError: false,
    tdsGenMessage: null,
    tdsGenData: null,

    tdsValiLoading: false,
    tdsValiSuccess: false,
    tdsValiError: false,
    tdsValiMessage: null,
    tdsValiData: null,

    tdsNotiLoading: false,
    tdsNotiSuccess: false,
    tdsNotiError: false,
    tdsNotiMessage: null,
    tdsNotiData: null,
};

export const getTdsAllData = createAsyncThunk(
    "getTdsAllData",
    async (body) => {
        const { path, data } = body;
        const url = baseUrl + path;

        const result = {
            data: {
                status: 200,
                message: "Sorry, you can only view the data, not create it.",
                data: [],
            },
        };
        return parseInt(accountType) === 2
            ? result
            : await axios
                .post(url, data, config)
                .then((response) => {
                    return response;
                })
                .catch((error) => {
                    if (!navigator.onLine) {
                        let data = {
                            response: {
                                data: [],
                                message: "No Internet Connection Found",
                                success: false,
                            },
                        };
                        return data;
                    } else {
                        return error;
                    }
                });
    }
);

export const getTdsEmpListData = createAsyncThunk(
    "getTdsEmpListData",
    async (body) => {
        const { path, data } = body;
        const url = baseUrl + path;

        const result = {
            data: {
                status: 200,
                message: "Sorry, you can only view the data, not create it.",
                data: [],
            },
        };
        return parseInt(accountType) === 2
            ? result
            : await axios
                .post(url, data, config)
                .then((response) => {
                    return response;
                })
                .catch((error) => {
                    if (!navigator.onLine) {
                        let data = {
                            response: {
                                data: [],
                                message: "No Internet Connection Found",
                                success: false,
                            },
                        };
                        return data;
                    } else {
                        return error;
                    }
                });
    }
);

export const getTdsDecListData = createAsyncThunk(
    "getTdsDecListData",
    async (body) => {
        const { path, data } = body;
        const url = baseUrl + path;

        const result = {
            data: {
                status: 200,
                message: "Sorry, you can only view the data, not create it.",
                data: [],
            },
        };
        return parseInt(accountType) === 2
            ? result
            : await axios
                .post(url, data, config)
                .then((response) => {
                    return response;
                })
                .catch((error) => {
                    if (!navigator.onLine) {
                        let data = {
                            response: {
                                data: [],
                                message: "No Internet Connection Found",
                                success: false,
                            },
                        };
                        return data;
                    } else {
                        return error;
                    }
                });
    }
);

export const tdsSaveData = createAsyncThunk(
    "tdsSaveData",
    async (body) => {
        const { path, data } = body;
        const url = baseUrl + path;

        const result = {
            data: {
                status: 200,
                message: "Sorry, you can only view the data, not create it.",
                data: [],
            },
        };
        return parseInt(accountType) === 2
            ? result
            : await axios
                .post(url, data, config)
                .then((response) => {
                    return response;
                })
                .catch((error) => {
                    if (!navigator.onLine) {
                        let data = {
                            response: {
                                data: [],
                                message: "No Internet Connection Found",
                                success: false,
                            },
                        };
                        return data;
                    } else {
                        return error;
                    }
                });
    }
);

export const saveTdsStatusData = createAsyncThunk(
    "saveTdsStatusData",
    async (body) => {
        const { path, data } = body;
        const url = baseUrl + path;

        const result = {
            data: {
                status: 200,
                message: "Sorry, you can only view the data, not create it.",
                data: [],
            },
        };
        return parseInt(accountType) === 2
            ? result
            : await axios
                .post(url, data, config)
                .then((response) => {
                    return response;
                })
                .catch((error) => {
                    if (!navigator.onLine) {
                        let data = {
                            response: {
                                data: [],
                                message: "No Internet Connection Found",
                                success: false,
                            },
                        };
                        return data;
                    } else {
                        return error;
                    }
                });
    }
);

export const getTdsGeneralRules = createAsyncThunk("getTdsGeneralRules", async (path) => {
    return await axios
        .get(`${baseUrl}${path}`, config)
        .then((response) => {
            return response;
        })
        .catch((error) => {
            if (!navigator.onLine) {
                let data = {
                    response: {
                        data: [],
                        message: "No Internet Connection Found",
                        success: false,
                    },
                    message: "No Internet Connection Found",
                };
                return data;
            } else {
                let data = {
                    response: {
                        data: {
                            message: error.message,
                        },
                    },
                };
                return error;
            }
        });
});

export const getTdsValidation = createAsyncThunk("getTdsValidation", async (path) => {
    return await axios
        .get(`${baseUrl}${path}`, config)
        .then((response) => {
            return response;
        })
        .catch((error) => {
            if (!navigator.onLine) {
                let data = {
                    response: {
                        data: [],
                        message: "No Internet Connection Found",
                        success: false,
                    },
                    message: "No Internet Connection Found",
                };
                return data;
            } else {
                let data = {
                    response: {
                        data: {
                            message: error.message,
                        },
                    },
                };
                return error;
            }
        });
});

export const getTdsNotification = createAsyncThunk("getTdsNotification", async (path) => {
    return await axios
        .get(`${baseUrl}${path}`, config)
        .then((response) => {
            return response;
        })
        .catch((error) => {
            if (!navigator.onLine) {
                let data = {
                    response: {
                        data: [],
                        message: "No Internet Connection Found",
                        success: false,
                    },
                    message: "No Internet Connection Found",
                };
                return data;
            } else {
                let data = {
                    response: {
                        data: {
                            message: error.message,
                        },
                    },
                };
                return error;
            }
        });
});

const TdsSlice = createSlice({
    name: "tds",
    initialState,

    reducers: {
        initTdsState: (state) => {
            state.tdsLoading = false;
            state.tdsSuccess = false;
            state.tdsError = false;
            state.tdsMessage = null;
            state.tdsData = null;
        },
        initStatusState: (state) => {
            state.tdsStatusLoading = false;
            state.tdsStatusSuccess = false;
            state.tdsStatusError = false;
            state.tdsStatusMessage = null;
            state.tdsStatusData = null;
        },
        initGenRules: (state) => {
            state.tdsGenLoading = false;
            state.tdsGenSuccess = false;
            state.tdsGenError = false;
            state.tdsGenMessage = null;
            state.tdsGenData = null;
        },
        initValiRules: (state) => {
            state.tdsValiLoading = false;
            state.tdsValiSuccess = false;
            state.tdsValiError = false;
            state.tdsValiMessage = null;
            state.tdsValiData = null;
        },
        initNotiRules: (state) => {
            state.tdsNotiLoading = false;
            state.tdsNotiSuccess = false;
            state.tdsNotiError = false;
            state.tdsNotiMessage = null;
            state.tdsNotiData = null;
        },
        initAllTds: (state) => {
            state.tdsAllLoading = false;
            state.tdsAllSuccess = false;
            state.tdsAllError = false;
            state.tdsAllMessage = null;
        },
        initTdsEmpList: (state) => {
            state.tdsEmpListLoading = false;
            state.tdsEmpListSuccess = false;
            state.tdsEmpListError = false;
            state.tdsEmpListMessage = null;
        },
        initDecList: (state) => {
            state.tdsDeclLoading = false;
            state.tdsDeclSuccess = false;
            state.tdsDeclError = false;
            state.tdsDeclMessage = null;
        } 
    },
    // 
    extraReducers: (builder) => {
        // -------------------------------------------------
        builder.addCase(getTdsAllData.pending, (state) => {
            state.tdsAllLoading = true;
            state.tdsAllSuccess = false;
            state.tdsAllError = false;
            state.tdsAllMessage = null;
            state.tdsAllData = null;
        });
        builder.addCase(getTdsAllData.fulfilled, (state, action) => {
            if (action.payload.status == 200 || action.payload.status == 201) {
                if (
                    action.payload.data.status == true ||
                    action.payload.data.status == "true"
                ) {
                    state.tdsAllLoading = false;
                    state.tdsAllSuccess = accountType == 2 ? false : true;
                    state.tdsAllError = accountType == 2 ? true : false;
                    state.tdsAllMessage = action.payload.data.message;
                    state.tdsAllData = action.payload.data.data;
                } else {
                    state.tdsAllLoading = false;
                    state.tdsAllSuccess = false;
                    state.tdsAllError = true;
                    state.tdsAllMessage =
                        action.payload.data.msg == undefined
                            ? action.payload.data.message
                            : action.payload.data.msg;
                }
            } else {
                state.tdsAllLoading = false;
                state.tdsAllSuccess = false;
                state.tdsAllError = true;
                state.tdsAllMessage =
                    accountType == 2
                        ? action.payload?.data?.message
                        : action.payload?.response?.data?.message
                            ? action.payload?.response?.data?.message
                            : action.payload.message;
                state.tdsAllData = null;
            }
        });
        builder.addCase(getTdsAllData.rejected, (state) => {
            state.tdsAllLoading = false;
            state.tdsAllSuccess = false;
            state.tdsAllError = true;
            state.tdsAllMessage = null;
            state.tdsAllData = null;
        });
        // -------------------------------------------------
        builder.addCase(getTdsEmpListData.pending, (state) => {
            state.tdsEmpListLoading = true;
            state.tdsEmpListSuccess = false;
            state.tdsEmpListError = false;
            state.tdsEmpListMessage = null;
            state.tdsEmpListData = null;
        });
        builder.addCase(getTdsEmpListData.fulfilled, (state, action) => {
            if (action.payload.status == 200 || action.payload.status == 201) {
                if (
                    action.payload.data.status == true ||
                    action.payload.data.status == "true"
                ) {
                    state.tdsEmpListLoading = false;
                    state.tdsEmpListSuccess = accountType == 2 ? false : true;
                    state.tdsEmpListError = accountType == 2 ? true : false;
                    state.tdsEmpListMessage = action.payload.data.message;
                    state.tdsEmpListData = action.payload.data.data;
                } else {
                    state.tdsEmpListLoading = false;
                    state.tdsEmpListSuccess = false;
                    state.tdsEmpListError = true;
                    state.tdsEmpListMessage =
                        action.payload.data.msg == undefined
                            ? action.payload.data.message
                            : action.payload.data.msg;
                }
            } else {
                state.tdsEmpListLoading = false;
                state.tdsEmpListSuccess = false;
                state.tdsEmpListError = true;
                state.tdsEmpListMessage =
                    accountType == 2
                        ? action.payload?.data?.message
                        : action.payload?.response?.data?.message
                            ? action.payload?.response?.data?.message
                            : action.payload.message;
                state.tdsEmpListData = null;
            }
        });
        builder.addCase(getTdsEmpListData.rejected, (state) => {
            state.tdsEmpListLoading = false;
            state.tdsEmpListSuccess = false;
            state.tdsEmpListError = true;
            state.tdsEmpListMessage = null;
            state.tdsEmpListData = null;
        });
        // -------------------------------------------------
        builder.addCase(getTdsDecListData.pending, (state) => {
            state.tdsDeclLoading = true;
            state.tdsDeclSuccess = false;
            state.tdsDeclError = false;
            state.tdsDeclMessage = null;
            state.tdsDeclData = null;
        });
        builder.addCase(getTdsDecListData.fulfilled, (state, action) => {
            if (action.payload.status == 200 || action.payload.status == 201) {
                if (
                    action.payload.data.status == true ||
                    action.payload.data.status == "true"
                ) {
                    state.tdsDeclLoading = false;
                    state.tdsDeclSuccess = accountType == 2 ? false : true;
                    state.tdsDeclError = accountType == 2 ? true : false;
                    state.tdsDeclMessage = action.payload.data.message;
                    state.tdsDeclData = action.payload.data.data;
                } else {
                    state.tdsDeclLoading = false;
                    state.tdsDeclSuccess = false;
                    state.tdsDeclError = true;
                    state.tdsDeclMessage =
                        action.payload.data.msg == undefined
                            ? action.payload.data.message
                            : action.payload.data.msg;
                }
            } else {
                state.tdsDeclLoading = false;
                state.tdsDeclSuccess = false;
                state.tdsDeclError = true;
                state.tdsDeclMessage =
                    accountType == 2
                        ? action.payload?.data?.message
                        : action.payload?.response?.data?.message
                            ? action.payload?.response?.data?.message
                            : action.payload.message;
                state.tdsDeclData = null;
            }
        });
        builder.addCase(getTdsDecListData.rejected, (state) => {
            state.tdsDeclLoading = false;
            state.tdsDeclSuccess = false;
            state.tdsDeclError = true;
            state.tdsDeclMessage = null;
            state.tdsDeclData = null;
        });
        // -------------------------------------------------
        builder.addCase(tdsSaveData.pending, (state) => {
            state.tdsLoading = true;
            state.tdsSuccess = false;
            state.tdsError = false;
            state.tdsMessage = null;
            state.tdsData = null;
        });
        builder.addCase(tdsSaveData.fulfilled, (state, action) => {
            if (action.payload.status == 200 || action.payload.status == 201) {
                if (
                    action.payload.data.status == true ||
                    action.payload.data.status == "true"
                ) {
                    state.tdsLoading = false;
                    state.tdsSuccess = accountType == 2 ? false : true;
                    state.tdsError = accountType == 2 ? true : false;
                    state.tdsMessage = action.payload.data.message;
                    state.tdsData = action.payload.data.data;
                } else {
                    state.tdsLoading = false;
                    state.tdsSuccess = false;
                    state.tdsError = true;
                    state.tdsMessage =
                        action.payload.data.msg == undefined
                            ? action.payload.data.message
                            : action.payload.data.msg;
                }
            } else {
                state.tdsLoading = false;
                state.tdsSuccess = false;
                state.tdsError = true;
                state.tdsMessage =
                    accountType == 2
                        ? action.payload?.data?.message
                        : action.payload?.response?.data?.message
                            ? action.payload?.response?.data?.message
                            : action.payload.message;
                state.tdsData = null;
            }
        });
        builder.addCase(tdsSaveData.rejected, (state) => {
            state.tdsLoading = false;
            state.tdsSuccess = false;
            state.tdsError = true;
            state.tdsMessage = null;
            state.tdsData = null;
        });
        // -------------------------------------------------
        builder.addCase(saveTdsStatusData.pending, (state) => {
            state.tdsStatusLoading = true;
            state.tdsStatusSuccess = false;
            state.tdsStatusError = false;
            state.tdsStatusMessage = null;
            state.tdsStatusData = null;
        });
        builder.addCase(saveTdsStatusData.fulfilled, (state, action) => {
            if (action.payload.status == 200 || action.payload.status == 201) {
                if (
                    action.payload.data.status == true ||
                    action.payload.data.status == "true"
                ) {
                    state.tdsStatusLoading = false;
                    state.tdsStatusSuccess = accountType == 2 ? false : true;
                    state.tdsStatusError = accountType == 2 ? true : false;
                    state.tdsStatusMessage = action.payload.data.message;
                    state.tdsStatusData = action.payload.data.data;
                } else {
                    state.tdsStatusLoading = false;
                    state.tdsStatusSuccess = false;
                    state.tdsStatusError = true;
                    state.tdsStatusMessage =
                        action.payload.data.msg == undefined
                            ? action.payload.data.message
                            : action.payload.data.msg;
                }
            } else {
                state.tdsStatusLoading = false;
                state.tdsStatusSuccess = false;
                state.tdsStatusError = true;
                state.tdsStatusMessage =
                    accountType == 2
                        ? action.payload?.data?.message
                        : action.payload?.response?.data?.message
                            ? action.payload?.response?.data?.message
                            : action.payload.message;
                state.tdsStatusData = null;
            }
        });
        builder.addCase(saveTdsStatusData.rejected, (state) => {
            state.tdsStatusLoading = false;
            state.tdsStatusSuccess = false;
            state.tdsStatusError = true;
            state.tdsStatusMessage = null;
            state.tdsStatusData = null;
        });
        // ------------------------------------------------- saveTdsStatusData
        builder.addCase(getTdsGeneralRules.pending, (state) => {
            state.tdsGenLoading = true;
            state.tdsGenSuccess = false;
            state.tdsGenError = false;
            state.tdsGenMessage = null;
            state.tdsGenData = null;
        });
        builder.addCase(getTdsGeneralRules.fulfilled, (state, action) => {
            if (action.payload.status == 200 || action.payload.status == 201) {
                if (
                    action.payload.data.status == true ||
                    action.payload.data.status == "true"
                ) {
                    state.tdsGenLoading = false;
                    state.tdsGenSuccess = accountType == 2 ? false : true;
                    state.tdsGenError = accountType == 2 ? true : false;
                    state.tdsGenMessage = action.payload.data.message;
                    state.tdsGenData = action.payload.data.data;
                } else {
                    state.tdsGenLoading = false;
                    state.tdsGenSuccess = false;
                    state.tdsGenError = true;
                    state.tdsGenMessage =
                        action.payload.data.msg == undefined
                            ? action.payload.data.message
                            : action.payload.data.msg;
                }
            } else {
                state.tdsGenLoading = false;
                state.tdsGenSuccess = false;
                state.tdsGenError = true;
                state.tdsGenMessage =
                    accountType == 2
                        ? action.payload?.data?.message
                        : action.payload?.response?.data?.message
                            ? action.payload?.response?.data?.message
                            : action.payload.message;
                state.tdsGenData = null;
            }
        });
        builder.addCase(getTdsGeneralRules.rejected, (state) => {
            state.tdsGenLoading = false;
            state.tdsGenSuccess = false;
            state.tdsGenError = true;
            state.tdsGenMessage = null;
            state.tdsGenData = null;
        });
        // ------------------------------------------------- 
        builder.addCase(getTdsValidation.pending, (state) => {
            state.tdsValiLoading = true;
            state.tdsValiSuccess = false;
            state.tdsValiError = false;
            state.tdsValiMessage = null;
            state.tdsValiData = null;
        });
        builder.addCase(getTdsValidation.fulfilled, (state, action) => {
            if (action.payload.status == 200 || action.payload.status == 201) {
                if (
                    action.payload.data.status == true ||
                    action.payload.data.status == "true"
                ) {
                    state.tdsValiLoading = false;
                    state.tdsValiSuccess = accountType == 2 ? false : true;
                    state.tdsValiError = accountType == 2 ? true : false;
                    state.tdsValiMessage = action.payload.data.message;
                    state.tdsValiData = action.payload.data.data;
                } else {
                    state.tdsValiLoading = false;
                    state.tdsValiSuccess = false;
                    state.tdsValiError = true;
                    state.tdsValiMessage =
                        action.payload.data.msg == undefined
                            ? action.payload.data.message
                            : action.payload.data.msg;
                }
            } else {
                state.tdsValiLoading = false;
                state.tdsValiSuccess = false;
                state.tdsValiError = true;
                state.tdsValiMessage =
                    accountType == 2
                        ? action.payload?.data?.message
                        : action.payload?.response?.data?.message
                            ? action.payload?.response?.data?.message
                            : action.payload.message;
                state.tdsValiData = null;
            }
        });
        builder.addCase(getTdsValidation.rejected, (state) => {
            state.tdsValiLoading = false;
            state.tdsValiSuccess = false;
            state.tdsValiError = true;
            state.tdsValiMessage = null;
            state.tdsValiData = null;
        });
        // ------------------------------------------------- 
        builder.addCase(getTdsNotification.pending, (state) => {
            state.tdsNotiLoading = true;
            state.tdsNotiSuccess = false;
            state.tdsNotiError = false;
            state.tdsNotiMessage = null;
            state.tdsNotiData = null;
        });
        builder.addCase(getTdsNotification.fulfilled, (state, action) => {
            if (action.payload.status == 200 || action.payload.status == 201) {
                if (
                    action.payload.data.status == true ||
                    action.payload.data.status == "true"
                ) {
                    state.tdsNotiLoading = false;
                    state.tdsNotiSuccess = accountType == 2 ? false : true;
                    state.tdsNotiError = accountType == 2 ? true : false;
                    state.tdsNotiMessage = action.payload.data.message;
                    state.tdsNotiData = action.payload.data.data;
                } else {
                    state.tdsNotiLoading = false;
                    state.tdsNotiSuccess = false;
                    state.tdsNotiError = true;
                    state.tdsNotiMessage =
                        action.payload.data.msg == undefined
                            ? action.payload.data.message
                            : action.payload.data.msg;
                }
            } else {
                state.tdsNotiLoading = false;
                state.tdsNotiSuccess = false;
                state.tdsNotiError = true;
                state.tdsNotiMessage =
                    accountType == 2
                        ? action.payload?.data?.message
                        : action.payload?.response?.data?.message
                            ? action.payload?.response?.data?.message
                            : action.payload.message;
                state.tdsNotiData = null;
            }
        });
        builder.addCase(getTdsNotification.rejected, (state) => {
            state.tdsNotiLoading = false;
            state.tdsNotiSuccess = false;
            state.tdsNotiError = true;
            state.tdsNotiMessage = null;
            state.tdsNotiData = null;
        });
    },
});

export const { initTdsState, initGenRules, initValiRules, initNotiRules, initAllTds, initTdsEmpList, initDecList, initStatusState } =
    TdsSlice.actions;

export default TdsSlice.reducer;
