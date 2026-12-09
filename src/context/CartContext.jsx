import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { getPrimaryProductImage } from '../utils/productImages';

const CartContext = createContext(null);
const CART_STORAGE_KEY = 'tellow_temp_cart_v1';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => removeToast(id), 3400);
    },
    [removeToast]
  );

  const addToCart = useCallback(
    (product, selectedWeightObj, quantity = 1) => {
      if (!product || !selectedWeightObj) return;
      if (!product.available || (Number(selectedWeightObj.stock) || 0) <= 0) {
        addToast('Selected pack is currently out of stock.', 'error');
        return;
      }

      setItems((prev) => {
        const key = `${product.id}__${selectedWeightObj.weight}`;
        const existing = prev.find((item) => item.key === key);
        const maxStock = Number(selectedWeightObj.stock) || 99;

        if (existing) {
          const nextQty = Math.min(existing.quantity + quantity, maxStock);
          return prev.map((item) =>
            item.key === key
              ? {
                  ...item,
                  quantity: nextQty,
                  price: Number(selectedWeightObj.price),
                  maxStock,
                }
              : item
          );
        }

        return [
          ...prev,
          {
            key,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            category: product.category,
            weight: selectedWeightObj.weight,
            price: Number(selectedWeightObj.price),
            compareAtPrice: Number(selectedWeightObj.compareAtPrice || 0),
            image: getPrimaryProductImage(product),
            quantity: Math.min(quantity, maxStock),
            maxStock,
          },
        ];
      });

      addToast(`Added ${product.name} (${selectedWeightObj.weight}) to cart`);
    },
    [addToast]
  );

  const updateQuantity = useCallback((key, quantity) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.key === key
          ? { ...item, quantity: Math.min(quantity, item.maxStock || 99) }
          : item
      )
    );
  }, []);

  const removeFromCart = useCallback(
    (key) => {
      setItems((prev) => prev.filter((item) => item.key !== key));
      addToast('Item removed from cart', 'info');
    },
    [addToast]
  );

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const cartCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      cartCount,
      subtotal,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toasts,
      addToast,
      removeToast,
    }),
    [
      items,
      cartCount,
      subtotal,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toasts,
      addToast,
      removeToast,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
