import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { cartService } from '../../services/api';

const EMPTY_CART = {
  cartId: null,
  items: [],
  totalItems: 0,
  subtotal: 0,
  discountAmount: 0,
  discountedSubtotal: 0,
  shippingFee: 0,
  totalAmount: 0,
  freeShippingThreshold: 100,
};

export const fetchCart = createAsyncThunk(
  'cart/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const res = await cartService.get();
      return res.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const addToCartThunk = createAsyncThunk(
  'cart/addItem',
  async ({ productId, quantity = 1 }, { rejectWithValue }) => {
    try {
      const res = await cartService.addItem({ productId, quantity });
      return res.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateCartItemThunk = createAsyncThunk(
  'cart/updateItem',
  async ({ itemId, quantity }, { rejectWithValue }) => {
    try {
      const res = await cartService.updateItem(itemId, quantity);
      return res.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const removeCartItemThunk = createAsyncThunk(
  'cart/removeItem',
  async (itemId, { rejectWithValue }) => {
    try {
      const res = await cartService.removeItem(itemId);
      return res.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const clearCartThunk = createAsyncThunk(
  'cart/clear',
  async (_, { rejectWithValue }) => {
    try {
      const res = await cartService.clear();
      return res.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    ...EMPTY_CART,
    loading: false,
    updatingId: null,
    error: null,
  },
  reducers: {
    resetCartState(state) {
      Object.assign(state, EMPTY_CART);
      state.loading = false;
      state.updatingId = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const applyCartData = (state, action) => {
      state.loading = false;
      state.updatingId = null;
      state.error = null;
      Object.assign(state, action.payload || EMPTY_CART);
    };

    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCart.fulfilled, applyCartData)
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(addToCartThunk.pending, (state) => {
        state.loading = true;
      })
      .addCase(addToCartThunk.fulfilled, applyCartData)
      .addCase(addToCartThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateCartItemThunk.pending, (state, action) => {
        state.updatingId = action.meta.arg.itemId;
      })
      .addCase(updateCartItemThunk.fulfilled, applyCartData)
      .addCase(updateCartItemThunk.rejected, (state, action) => {
        state.updatingId = null;
        state.error = action.payload;
      })
      .addCase(removeCartItemThunk.pending, (state, action) => {
        state.updatingId = action.meta.arg;
      })
      .addCase(removeCartItemThunk.fulfilled, applyCartData)
      .addCase(removeCartItemThunk.rejected, (state, action) => {
        state.updatingId = null;
        state.error = action.payload;
      })
      .addCase(clearCartThunk.fulfilled, applyCartData);
  },
});

export const { resetCartState } = cartSlice.actions;
export default cartSlice.reducer;
