import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

export const LIMIT = 5;

export const fetchHotels = createAsyncThunk("hotels/fetch", async (_, { getState }) => {
  const { filters, page } = getState().hotels;
  const params = new URLSearchParams({
    ...filters,
    limit: LIMIT,
    offset: (page - 1) * LIMIT,
  });
  const res = await fetch("/api/hotels?" + params);
  if (!res.ok) throw new Error("Could not load hotels");
  return res.json();
});
export const deleteHotel = createAsyncThunk("hotels/delete", async (id) => {
  const res = await fetch("/api/hotels/" + id, { method: "DELETE" });
  if (!res.ok) throw new Error("Delete failed");
  return id;
});
const hotelSlice = createSlice({
  name: "hotels",
  initialState: {
    list: [],
    total: 0,
    page: 1,
    filters: { title: "", minPrice: "", maxPrice: "" },
    loading: false,
    error: null,
    requestId: null,
  },
  reducers: {
    setFilters: (state, action) => {
      state.filters = action.payload;
      state.page = 1; 
    },
    setPage: (state, action) => {
      state.page = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHotels.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchHotels.fulfilled, (state, action) => {
        // ignore old responses
        if (state.requestId !== action.meta.requestId) return;
        state.loading = false;
        state.list = action.payload.hotels;
        state.total = action.payload.total;
      })
      .addCase(fetchHotels.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { setFilters, setPage } = hotelSlice.actions;
export default hotelSlice.reducer;
