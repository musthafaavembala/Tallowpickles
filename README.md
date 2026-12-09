# TELLOW — Artisanal Indian Pickle E-Commerce

**Tagline:** *Authentic Taste. Premium Quality.*

TELLOW is a full-featured React + Vite + Tailwind CSS + Firebase e-commerce storefront and Admin Dashboard built for a premium Indian non-vegetarian pickle brand featuring **Beef Pickle**, **Chicken Pickle**, and **Fish Pickle**.

---

## Project Structure

```
src/
├── components/
│   ├── brand/           # Custom TELLOW wordmark & emblem (TellowLogo.jsx)
│   ├── common/          # ProductCard, OptimizedImage, EmptyState, PageHeader, ToastContainer
│   └── layout/          # Customer Header/Footer & Admin Dashboard Sidebar Shell
├── context/
│   ├── AuthContext.jsx  # Customer Auth, Admin Verification, Wishlist & Addresses
│   ├── CartContext.jsx  # Shopping Cart (temporary localStorage) & Toasts
│   └── StoreContext.jsx # Real-time Firestore sync / Demo Preview state
├── data/
│   └── demoData.js      # Initial temporary demo catalog & sample reviews
├── lib/
│   └── firebase.js      # Safe client-side Firebase App/Auth/Firestore/Storage init
├── pages/
│   ├── customer/        # Home, Shop, Category pages, Product Details, Cart, Checkout, Auth, Orders, Policies
│   └── admin/           # Admin Login, Dashboard, Products, Add/Edit Product, Categories, Orders, Customers, Inventory, Settings
├── services/            # Modular Firestore, Auth, Storage, Order & Phase 2 Payment adapters
└── utils/               # Currency, date, stock & order status helpers
```

---

## Running Locally (Demo Preview Mode)

```bash
npm install
npm run dev
```

When `.env` does not contain Firebase credentials, the application automatically runs in **Demo Preview Mode** with temporary sample products and in-memory Admin CRUD so you can preview every storefront and Admin Dashboard workflow immediately.

---

## Connecting Firebase (Production Setup)

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com/).
2. Enable **Authentication** → **Email/Password**.
3. Create a **Cloud Firestore** database.
4. Enable **Firebase Storage** for direct phone/desktop product image uploads.
5. Copy `.env.example` to `.env` and fill in your Firebase Web App config keys (`VITE_FIREBASE_*`).
6. Deploy security rules:
   ```bash
   firebase deploy --only firestore:rules,storage
   ```
7. Grant Admin access to your authorized user UID by creating a document in Firestore at `admins/{YOUR_AUTH_UID}` (or setting the `admin: true` custom claim via Firebase Admin SDK).

### Optional Order-Shipped Notifications

Set `VITE_ORDER_SHIPPED_NOTIFICATION_URL` to an HTTPS backend endpoint to send a notification when an admin saves an order as shipped. The app sends a `POST` request with a Firebase ID token in the `Authorization` header and an `Idempotency-Key` header. The JSON body contains `event: "order_shipped"`, `orderId`, `courierCompany`, `trackingNumber`, and `shipmentDate`.

The endpoint must verify the Firebase token and admin privileges, retrieve the order/customer contact securely by `orderId`, and send the configured email or SMS. It should deduplicate requests by the idempotency key. No notification is sent when the endpoint URL is unset; do not put notification-provider secrets in frontend environment variables.

---

## Free-Tier Deployment

```bash
npm run build
```

Deploy the `dist/` output to **Firebase Hosting**, **Vercel**, or **Netlify** (all include generous free tiers and SPA rewrite support).
