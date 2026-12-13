export const initialCart = [];
const validStock = item => Math.max(0, Math.floor(Number(item.stock) || 0));
export function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_TO_CART': {
      const product = action.product;
      if (!product?.id || validStock(product) < 1) return state;
      const existing = state.find(item => item.id === product.id);
      if (existing)
        return state.map(item =>
          item.id === product.id
            ? {
                ...item,
                quantity: Math.min(item.quantity + 1, validStock(item)),
              }
            : item,
        );
      return [
        ...state,
        {
          id: product.id,
          title: product.title,
          price: Number(product.price) || 0,
          thumbnail: product.thumbnail || '',
          stock: validStock(product),
          quantity: 1,
        },
      ];
    }
    case 'REMOVE_FROM_CART':
      return state.filter(item => item.id !== action.id);
    case 'INCREASE_QUANTITY':
      return state.map(item =>
        item.id === action.id
          ? { ...item, quantity: Math.min(item.quantity + 1, validStock(item)) }
          : item,
      );
    case 'DECREASE_QUANTITY':
      return state.map(item =>
        item.id === action.id
          ? { ...item, quantity: Math.max(1, item.quantity - 1) }
          : item,
      );
    case 'CLEAR_CART':
      return [];
    case 'RESTORE_CART': {
      if (!Array.isArray(action.items)) return [];
      const ids = new Set();
      return action.items.reduce((result, item) => {
        if (
          !item ||
          !Number.isFinite(item.id) ||
          ids.has(item.id) ||
          validStock(item) < 1 ||
          !Number.isFinite(item.price)
        )
          return result;
        ids.add(item.id);
        result.push({
          ...item,
          quantity: Math.min(
            validStock(item),
            Math.max(1, Math.floor(Number(item.quantity) || 1)),
          ),
        });
        return result;
      }, []);
    }
    default:
      return state;
  }
}
