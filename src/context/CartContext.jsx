import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { getPrimaryProductImage } from '../utils/productImages';
import { getCatalogProduct, isCatalogProduct } from '../utils/catalog';
import { getProductVariant } from '../utils/productVariants';

const CartContext = createContext(null);
const CART_STORAGE_KEY = 'tellow_temp_cart_v1';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed)
        ? parsed
            .filter(
              (item) =>
                isCatalogProduct(item) &&
                getProductVariant(item.name, item.weight) &&
                Number.isInteger(Number(item.quantity)) &&
                Number(item.quantity) > 0
            )
            .map((item) => {
              const product = getCatalogProduct(item);
              const variant = getProductVariant(product.name, item.weight);
              return {
                ...item,
                name: product.name,
                category: product.category,
                slug: product.slug,
                price: variant.price,
                image: product.image,
                maxStock: undefined,
              };
            })
        : [];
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
      if (!product || !selectedWeightObj || !isCatalogProduct(product)) return;
      const variant = getProductVariant(product.name, selectedWeightObj.weight);
      if (!variant) {
        addToast('This product is not configured for purchase yet.', 'error');
        return;
      }
      const stockIsConfigured =
        selectedWeightObj.stock !== undefined &&
        selectedWeightObj.stock !== null &&
        selectedWeightObj.stock !== '';
      const stock = stockIsConfigured ? Number(selectedWeightObj.stock) : null;
      if (stockIsConfigured && (!Number.isSafeInteger(stock) || stock < 0)) {
        addToast('This product has invalid stock information. Please contact TALLOW.', 'error');
        return;
      }
      if (product.available === false || (stockIsConfigured && stock === 0)) {
        addToast('Selected pack is currently out of stock.', 'error');
        return;
      }

      setItems((prev) => {
        const key = `${product.id}__${selectedWeightObj.weight}`;
        const existing = prev.find((item) => item.key === key);
        const maxStock = stockIsConfigured ? stock : undefined;

        if (existing) {
          const nextQty = stockIsConfigured
            ? Math.min(existing.quantity + quantity, maxStock)
            : existing.quantity + quantity;
          return prev.map((item) =>
            item.key === key
              ? {
                  ...item,
                  quantity: nextQty,
                  price: variant.price,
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
            price: variant.price,
            image: getPrimaryProductImage(product),
            quantity: stockIsConfigured ? Math.min(quantity, maxStock) : quantity,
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
          ? {
              ...item,
              quantity: Number.isFinite(Number(item.maxStock)) && Number(item.maxStock) > 0
                ? Math.min(quantity, Number(item.maxStock))
                : quantity,
            }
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
