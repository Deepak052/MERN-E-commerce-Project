import { createSlice } from '@reduxjs/toolkit';

let cartFromStorage = { items: [] };
try {
  const storedCart = localStorage.getItem('cart');
  if (storedCart && storedCart !== 'undefined') {
    cartFromStorage = JSON.parse(storedCart);
  }
} catch (e) {
  console.error("Failed to parse cart", e);
}

const saveCart = (state) => {
  localStorage.setItem('cart', JSON.stringify({ items: state.items }));
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: cartFromStorage,
  reducers: {
    addToCart: (state, action) => {
      const item = action.payload;
      const existing = state.items.find((i) => i.productId === item.productId && i.sku === item.sku);
      if (existing) {
        existing.quantity = Math.min(existing.quantity + item.quantity, item.stock);
      } else {
        state.items.push(item);
      }
      saveCart(state);
    },
    removeFromCart: (state, action) => {
      const payload = action.payload;
      const productId = typeof payload === 'string' ? payload : payload.productId;
      const sku = typeof payload === 'string' ? null : payload.sku;
      state.items = state.items.filter(
        (i) => !(i.productId === productId && (!sku || i.sku === sku))
      );
      saveCart(state);
    },
    updateQuantity: (state, action) => {
      const { productId, sku, quantity } = action.payload;
      const item = state.items.find((i) => i.productId === productId && (!sku || i.sku === sku));
      if (item && quantity > 0) {
        item.quantity = quantity;
      }
      saveCart(state);
    },
    clearCart: (state) => {
      state.items = [];
      saveCart(state);
    },
  },
});

// Selectors
export const selectCartItems = (state) => state.cart.items;
export const selectCartTotal = (state) =>
  state.cart.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
export const selectCartCount = (state) =>
  state.cart.items.reduce((acc, item) => acc + item.quantity, 0);

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
