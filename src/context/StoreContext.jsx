import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
} from '../data/demoData';
import {
  canonicalizeCatalogProduct,
  filterCatalogCategories,
  filterCatalogProducts,
  getCatalogProduct,
  isCatalogCategory,
  isCatalogProduct,
} from '../utils/catalog';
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

  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [hasFirestoreProducts, setHasFirestoreProducts] = useState(false);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [loadingProducts, setLoadingProducts] = useState(isFirebaseConfigured);

  // Real-time Firestore subscriptions when Firebase is configured
  useEffect(() => {
    if (!isFirebaseConfigured) return;

    const unsubProducts = isAdmin
      ? subscribeToAllProducts(
          (items) => {
            const firestoreProducts = filterCatalogProducts(items);
            setHasFirestoreProducts(firestoreProducts.length > 0);
            setProducts(firestoreProducts);
            setLoadingProducts(false);
          },
          () => {
            setHasFirestoreProducts(false);
            setProducts([]);
            setLoadingProducts(false);
          }
        )
      : subscribeToPublishedProducts(
          (items) => {
            const firestoreProducts = filterCatalogProducts(items);
            const hasItems = firestoreProducts.length > 0;
            setHasFirestoreProducts(hasItems);
            setProducts(hasItems ? firestoreProducts : INITIAL_PRODUCTS);
            setLoadingProducts(false);
          },
          () => {
            setHasFirestoreProducts(false);
            setProducts(INITIAL_PRODUCTS);
            setLoadingProducts(false);
          }
        );

    const unsubCategories = subscribeToCategories(
      (items) => {
        const firestoreCategories = filterCatalogCategories(items);
        setCategories(firestoreCategories.length > 0 ? firestoreCategories : INITIAL_CATEGORIES);
      },
      () => {
        setCategories(INITIAL_CATEGORIES);
      }
    );

    const unsubSettings = subscribeToSettings((data) => {
      setSettings((prev) => ({
        ...prev,
        ...data,
        supportPhone: INITIAL_SETTINGS.supportPhone,
      }));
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

  // Customer storefront displays published Firestore products, or canonical local catalog until Firestore is seeded
  const publishedProducts = useMemo(() => {
    if (isFirebaseConfigured && !hasFirestoreProducts && !loadingProducts) {
      return INITIAL_PRODUCTS;
    }
    return products.filter((p) => p.published === true);
  }, [hasFirestoreProducts, loadingProducts, products]);

  // Product Actions (Admin)
  const addProduct = useCallback(
    async (productData) => {
      if (isFirebaseConfigured && loadingProducts) {
        throw new Error('Wait for the catalog to finish loading before adding a product.');
      }
      const canonical = getCatalogProduct(productData);
      if (!canonical || !isCatalogProduct(productData)) {
        throw new Error('Only Beef Pickle, Chicken Pickle, and Toona Fish Pickle can be added.');
      }
      if (products.some((product) => product.name === canonical.name)) {
        throw new Error(`${canonical.name} is already in the catalog.`);
      }
      const catalogProduct = canonicalizeCatalogProduct(productData);
      if (isFirebaseConfigured) {
        const id = await createProductInFirestore(catalogProduct);
        addToast('Product created and synced to Firestore');
        return id;
      }

      const newId = `prod-${Date.now()}`;
      const now = new Date().toISOString();
      const newProduct = {
        ...catalogProduct,
        id: newId,
        createdAt: now,
        updatedAt: now,
      };
      setProducts((prev) => [newProduct, ...prev]);
      addToast('Product created in Demo Storefront');
      return newId;
    },
    [addToast, loadingProducts, products]
  );

  const updateProduct = useCallback(
    async (productId, updates) => {
      const existingProduct = products.find((product) => product.id === productId);
      const updatedProduct = { ...existingProduct, ...updates };
      const canonical = getCatalogProduct(updatedProduct);
      if (!existingProduct || !canonical || !isCatalogProduct(updatedProduct)) {
        throw new Error('Only Beef Pickle, Chicken Pickle, and Toona Fish Pickle can be updated.');
      }
      const catalogUpdates = canonicalizeCatalogProduct(updatedProduct);
      if (isFirebaseConfigured) {
        await updateProductInFirestore(productId, catalogUpdates);
        addToast('Product updated in Firestore');
        return;
      }
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? { ...p, ...catalogUpdates, updatedAt: new Date().toISOString() }
            : p
        )
      );
      addToast('Product updated');
    },
    [addToast, products]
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
      if (!isCatalogCategory(categoryData)) {
        throw new Error('Only Beef Pickle, Chicken Pickle, and Toona Fish Pickle categories are allowed.');
      }
      if (categories.some((category) => category.name === categoryData.name)) {
        throw new Error(`${categoryData.name} category already exists.`);
      }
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
    [addToast, categories]
  );

  const updateCategory = useCallback(
    async (categoryId, updates) => {
      const existingCategory = categories.find((category) => category.id === categoryId);
      const updatedCategory = { ...existingCategory, ...updates };
      if (!existingCategory || !isCatalogCategory(updatedCategory)) {
        throw new Error('Only Beef Pickle, Chicken Pickle, and Toona Fish Pickle categories are allowed.');
      }
      if (isFirebaseConfigured) {
        await updateCategoryInFirestore(categoryId, updatedCategory);
        addToast('Category updated');
        return;
      }
      setCategories((prev) =>
        prev.map((c) => (c.id === categoryId ? updatedCategory : c))
      );
      addToast('Category updated');
    },
    [addToast, categories]
  );

  const deleteCategory = useCallback(
    async (categoryId) => {
      const existingCategory = categories.find((category) => category.id === categoryId);
      if (!existingCategory || !isCatalogCategory(existingCategory)) {
        throw new Error('Only the Beef Pickle, Chicken Pickle, and Toona Fish Pickle categories can be removed.');
      }
      if (isFirebaseConfigured) {
        await deleteCategoryInFirestore(categoryId);
        addToast('Category removed', 'info');
        return;
      }
      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
      addToast('Category removed', 'info');
    },
    [addToast, categories]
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

  const seedCanonicalCatalog = useCallback(async () => {
    if (!isFirebaseConfigured) return;
    for (const category of INITIAL_CATEGORIES) {
      if (!categories.some((c) => c.name === category.name && !c.id.startsWith('cat-'))) {
        await createCategoryInFirestore({
          name: category.name,
          slug: category.slug,
          description: category.description || '',
          image: category.image,
          active: true,
          sortOrder: category.sortOrder || 1,
        });
      }
    }
    for (const product of INITIAL_PRODUCTS) {
      if (!products.some((p) => p.name === product.name)) {
        const { id: _unusedId, ...productPayload } = product;
        await createProductInFirestore(productPayload);
      }
    }
    addToast('TALLOW products and categories initialized in Firestore.');
  }, [addToast, categories, products]);

  // Store Settings (Admin)
  const updateSettings = useCallback(
    async (nextSettings) => {
      const officialSettings = {
        ...nextSettings,
        supportPhone: INITIAL_SETTINGS.supportPhone,
      };
      if (isFirebaseConfigured) {
        await saveSettingsInFirestore(officialSettings);
      }
      setSettings((prev) => ({ ...prev, ...officialSettings }));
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
      updateOrderStatus,
      updateOrderTracking,
      updateSettings,
      seedCanonicalCatalog,
      hasFirestoreProducts,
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
      updateOrderStatus,
      updateOrderTracking,
      updateSettings,
      seedCanonicalCatalog,
      hasFirestoreProducts,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
