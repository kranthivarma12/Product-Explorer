import React, {
  createContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { ActivityIndicator, View } from 'react-native';
import { cartReducer, initialCart } from './cartReducer';
import { loadCart, saveCart } from '../storage/cartStorage';
export const CartContext = createContext(null);
export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, initialCart);
  const [ready, setReady] = useState(false);
  const writeQueue = useRef(Promise.resolve());
  useEffect(() => {
    let active = true;
    loadCart().then(saved => {
      if (active) {
        dispatch({ type: 'RESTORE_CART', items: saved });
        setReady(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (ready) {
      writeQueue.current = writeQueue.current
        .catch(() => {})
        .then(() => saveCart(items))
        .catch(error => console.warn('Could not save cart', error));
    }
  }, [items, ready]);
  const value = useMemo(
    () => ({
      items,
      addToCart: product => dispatch({ type: 'ADD_TO_CART', product }),
      removeFromCart: id => dispatch({ type: 'REMOVE_FROM_CART', id }),
      increaseQuantity: id => dispatch({ type: 'INCREASE_QUANTITY', id }),
      decreaseQuantity: id => dispatch({ type: 'DECREASE_QUANTITY', id }),
      clearCart: () => dispatch({ type: 'CLEAR_CART' }),
      getCartTotal: () =>
        items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      getCartCount: () => items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    [items],
  );
  return (
    <CartContext.Provider value={value}>
      {ready ? (
        children
      ) : (
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        >
          <ActivityIndicator size="large" color="#4F46E5" />
        </View>
      )}
    </CartContext.Provider>
  );
}
