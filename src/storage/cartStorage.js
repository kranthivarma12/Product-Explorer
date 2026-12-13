import AsyncStorage from '@react-native-async-storage/async-storage';
export const CART_STORAGE_KEY = '@product_explorer_cart';
export async function saveCart(items) {
  await AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}
export async function loadCart() {
  try {
    const raw = await AsyncStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.warn('Could not restore cart', error);
    return [];
  }
}
export async function removeStoredCart() {
  await AsyncStorage.removeItem(CART_STORAGE_KEY);
}
