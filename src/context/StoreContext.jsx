import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_CUSTOMERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
} from '../data/demoData';
import { isFirebaseConfigured } from '../lib/firebase';
import {
  createProductInFirestore,
  deleteProductInFirestore,
  subscribeToAllProducts,
  subscribeToPublishedProducts,
  updateProductInFirestore,
} from '../services/productService';
import {
  createCategoryInFirestore,
  deleteCategoryInFirestore,
  subscribeToCategories,
  updateCategoryInFirestore,
} from '../services/categoryService';
import {
  createOrderInFirestore,
  generateOrderId,
  subscribeToAllOrders,
  subscribeToUserOrders,
  updateOrderTrackingInFirestore,
  updateOrderStatusInFirestore,
} from '../services/orderService';
import {
  saveSettingsInFirestore,
  subscribeToCustomers,
  subscribeToSettings,
} from '../services/settingsService';
import { deleteStorageImage } from '../services/storageService';
import { slugify } from '../utils/formatters';
import { validateOrderTrackingDetails } from '../utils/orderTracking';
import { useAuth } from './AuthContext';
import { useCart } from './CartContext';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const { user, isAdmin } = useAuth();
  const { addToast } = useCart();

  const [products, setProducts] = useState(isFirebaseConfigured ? [] : INITIAL_PRODUCTS);
  const [categories, setCategories] = useState(isFirebaseConfigured ? [] : INITIAL_CATEGORIES);
  const [orders, setOrders] = useState(isFirebaseConfigured ? [] : INITIAL_ORDERS);
  const [customers, setCustomers] = useState(isFirebaseConfigured ? [] : INITIAL_CUSTOMERS);
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [loadingProducts, setLoadingProducts] = useState(isFirebaseConfigured);

  // Real-time Firestore subscriptions when Firebase is configured
  useEffect(() => {
    if (!isFirebaseConfigured) return;

    const unsubProducts = isAdmin
      ? subscribeToAllProducts(
          (items) => {
            setProducts(items);
            setLoadingProducts(false);
          },
          () => setLoadingProducts(false)
        )
      : subscribeToPublishedProducts(
          (items) => {
            setProducts(items);
            setLoadingProducts(false);
          },
          () => setLoadingProducts(false)
        );

    const unsubCategories = subscribeToCategories((items) => {
      setCategories(items);
    });

    const unsubSettings = subscribeToSettings((data) => {
      setSettings((prev) => ({ ...prev, ...data }));
    });

    return () => {
      unsubProducts();
      unsubCategories();
      unsubSettings();
    };
  }, [isAdmin]);

  // Orders & Customers real-time subscriptions
  useEffect(() => {
    if (!isFirebaseConfigured) return;

    let unsubOrders = () => {};
    let unsubCustomers = () => {};

    if (isAdmin) {
      unsubOrders = subscribeToAllOrders(setOrders);
      unsubCustomers = subscribeToCustomers(setCustomers);
    } else if (user?.uid) {
      unsubOrders = subscribeToUserOrders(user.uid, setOrders);
    } else {
      setOrders([]);
    }

    return () => {
      unsubOrders();
      unsubCustomers();
    };
  }, [isAdmin, user?.uid]);

  // Customer storefront ALWAYS displays only published products
  const publishedProducts = useMemo(
    () => products.filter((p) => p.published === true),
    [products]
  );

  // Product Actions (Admin)
  const addProduct = useCallback(
    async (productData) => {
      if (isFirebaseConfigured) {
        const id = await createProductInFirestore(productData);
        addToast('Product created and synced to Firestore');
        return id;
      }

      const newId = `prod-${Date.now()}`;
      const now = new Date().toISOString();
      const newProduct = {
        ...productData,
        id: newId,
        slug: productData.slug || slugify(productData.name),
        createdAt: now,
        updatedAt: now,
      };
      setProducts((prev) => [newProduct, ...prev]);
      addToast('Product created in Demo Storefront');
      return newId;
    },
    [addToast]
  );

  const updateProduct = useCallback(
    async (productId, updates) => {
      if (isFirebaseConfigured) {
        await updateProductInFirestore(productId, updates);
        addToast('Product updated in Firestore');
        return;
      }
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? { ...p, ...updates, updatedAt: new Date().toISOString() }
            : p
        )
      );
      addToast('Product updated');
    },
    [addToast]
  );

  const deleteProduct = useCallback(
    async (productId) => {
      if (isFirebaseConfigured) {
        const product = products.find((item) => item.id === productId);
        await deleteProductInFirestore(productId);
        const cleanupErrors = [];
        for (const imageUrl of product?.images || []) {
          try {
            await deleteStorageImage(imageUrl);
          } catch (error) {
            cleanupErrors.push(error.message || 'Unknown Storage error');
          }
        }
        if (cleanupErrors.length) {
          throw new Error(
            `Product deleted, but an image could not be removed from Storage: ${cleanupErrors.join('; ')}`
          );
        }
        addToast('Product deleted', 'info');
        return;
      }
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      addToast('Product deleted', 'info');
    },
    [addToast, products]
  );

  const toggleProductPublish = useCallback(
    async (product) => {
      const nextState = !product.published;
      await updateProduct(product.id, { published: nextState });
    },
    [updateProduct]
  );

  // Category Actions (Admin)
  const addCategory = useCallback(
    async (categoryData) => {
      if (isFirebaseConfigured) {
        const id = await createCategoryInFirestore(categoryData);
        addToast('Category added');
        return id;
      }
      const id = `cat-${Date.now()}`;
      setCategories((prev) => [
        ...prev,
        {
          ...categoryData,
          id,
          slug: categoryData.slug || slugify(categoryData.name),
          sortOrder: prev.length + 1,
        },
      ]);
      addToast('Category added');
      return id;
    },
    [addToast]
  );

  const updateCategory = useCallback(
    async (categoryId, updates) => {
      if (isFirebaseConfigured) {
        await updateCategoryInFirestore(categoryId, updates);
        addToast('Category updated');
        return;
      }
      setCategories((prev) =>
        prev.map((c) => (c.id === categoryId ? { ...c, ...updates } : c))
      );
      addToast('Category updated');
    },
    [addToast]
  );

  const deleteCategory = useCallback(
    async (categoryId) => {
      if (isFirebaseConfigured) {
        await deleteCategoryInFirestore(categoryId);
        addToast('Category removed', 'info');
        return;
      }
      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
      addToast('Category removed', 'info');
    },
    [addToast]
  );

  // Order Actions
  const placeOrder = useCallback(
    async (orderInput) => {
      const orderId = generateOrderId();
      const now = new Date().toISOString();
      const orderPayload = {
        ...orderInput,
        id: orderId,
        userId: user?.uid || 'guest-demo',
        orderStatus: 'Order Placed',
        createdAt: now,
        updatedAt: now,
      };

      if (isFirebaseConfigured) {
        await createOrderInFirestore(orderPayload);
      } else {
        setOrders((prev) => [orderPayload, ...prev]);
        // Decrement demo stock quantities
        setProducts((prev) =>
          prev.map((prod) => {
            const matchingItems = orderInput.items.filter((i) => i.productId === prod.id);
            if (!matchingItems.length) return prod;
            return {
              ...prod,
              weights: prod.weights.map((w) => {
                const ordered = matchingItems.find((i) => i.weight === w.weight);
                if (!ordered) return w;
                return {
                  ...w,
                  stock: Math.max(0, (Number(w.stock) || 0) - ordered.quantity),
                };
              }),
            };
          })
        );
      }

      return orderPayload;
    },
    [user?.uid]
  );

  const updateOrderStatus = useCallback(
    async (orderId, orderStatus, courierNote) => {
      const currentOrder = orders.find((order) => order.id === orderId);
      if (!currentOrder) {
        throw new Error('The selected order could not be found.');
      }
      const nextDetails = {
        courierCompany: currentOrder.courierCompany || '',
        trackingNumber: currentOrder.trackingNumber || '',
        shipmentDate: currentOrder.shipmentDate || '',
        orderStatus,
      };
      const validationError = validateOrderTrackingDetails(nextDetails);
      if (validationError) {
        throw new Error(validationError);
      }
      if (isFirebaseConfigured) {
        await updateOrderStatusInFirestore(orderId, orderStatus, courierNote);
        addToast(`Order ${orderId} updated to ${orderStatus}`);
        return;
      }
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                orderStatus,
                courierNote: courierNote !== undefined ? courierNote : o.courierNote,
                updatedAt: new Date().toISOString(),
              }
            : o
        )
      );
      addToast(`Order ${orderId} updated to ${orderStatus}`);
    },
    [addToast, orders]
  );

  const updateOrderTracking = useCallback(
    async (orderId, trackingDetails) => {
      if (!orders.some((order) => order.id === orderId)) {
        throw new Error('The selected order could not be found.');
      }
      const validationError = validateOrderTrackingDetails(trackingDetails);
      if (validationError) {
        throw new Error(validationError);
      }
      if (isFirebaseConfigured) {
        await updateOrderTrackingInFirestore(orderId, trackingDetails);
      } else {
        setOrders((prev) =>
          prev.map((order) =>
            order.id === orderId
              ? {
                  ...order,
                  ...trackingDetails,
                  trackingNumber: trackingDetails.trackingNumber.trim(),
                  courierNote: trackingDetails.courierNote.trim(),
                  updatedAt: new Date().toISOString(),
                }
              : order
          )
        );
      }
      addToast(`Tracking details saved for ${orderId}`);
    },
    [addToast, orders]
  );

  // Store Settings (Admin)
  const updateSettings = useCallback(
    async (nextSettings) => {
      if (isFirebaseConfigured) {
        await saveSettingsInFirestore(nextSettings);
      }
      setSettings((prev) => ({ ...prev, ...nextSettings }));
      addToast('Store settings saved');
    },
    [addToast]
  );

  const value = useMemo(
    () => ({
      products,
      publishedProducts,
      categories,
      orders,
      customers,
      settings,
      loadingProducts,
      addProduct,
      updateProduct,
      deleteProduct,
      toggleProductPublish,
      addCategory,
      updateCategory,
      deleteCategory,
      placeOrder,
      updateOrderStatus,
      updateOrderTracking,
      updateSettings,
    }),
    [
      products,
      publishedProducts,
      categories,
      orders,
      customers,
      settings,
      loadingProducts,
      addProduct,
      updateProduct,
      deleteProduct,
      toggleProductPublish,
      addCategory,
      updateCategory,
      deleteCategory,
      placeOrder,
      updateOrderStatus,
      updateOrderTracking,
      updateSettings,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
