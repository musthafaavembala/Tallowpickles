# TALLOW — Artisanal Indian Pickle E-Commerce

**Tagline:** *Authentic Taste. Premium Quality.*

TALLOW is a React + Vite + Tailwind CSS + Firebase storefront and Admin Dashboard for **Beef Pickle**, **Chicken Pickle**, and **Toona Fish Pickle**.

---

## Project Structure

```
src/
├── components/
│   ├── brand/           # TALLOW wordmark & official logo image (TellowLogo.jsx)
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
├── services/            # Firestore, Auth, Storage and existing-order management
└── utils/               # Currency, date, stock & order status helpers
```

---

## Running Locally (Demo Preview Mode)

```bash
npm install
npm run dev
```

When `.env` does not contain Firebase configuration during `npm run dev`, the storefront runs in **Demo Preview Mode** with temporary sample products. Admin access requires Firebase Authentication and is unavailable in demo mode. Demo orders are not persisted. Production builds fail closed instead of presenting demo data as a live store.

---

## Connecting Firebase (Production Setup)

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com/).
2. Enable **Authentication** → **Email/Password**.
3. Create a **Cloud Firestore** database.
4. Enable **Firebase Storage** for direct phone/desktop product image uploads.
5. Copy `.env.example` to `.env` and fill in your Firebase Web App config keys (`VITE_FIREBASE_*`).
6. Select your Firebase project in the Firebase CLI, then deploy the backend, rules, indexes, and Storage rules:
   ```bash
   firebase use --add
   firebase deploy --only functions,firestore:rules,firestore:indexes,storage
   ```
   Cloud Functions use Node.js 22 in `us-central1` and require a Firebase project eligible for Functions deployment (typically the Blaze plan with billing enabled).
7. Create the Firebase Authentication account for `tallowpickles@gmail.com`, then grant that account Admin access by creating a document in Firestore at `admins/{YOUR_AUTH_UID}` (or setting the `admin: true` custom claim via Firebase Admin SDK). The application and database rules reject admin access for every other email address.

Customer checkout requires a signed-in customer and submits a prefilled order request to the store's configured WhatsApp number. It supports Cash on Delivery and UPI / Google Pay; no payment is collected on the website, and new order requests or stock changes are not written to Firebase. The `placeOrder` callable now rejects requests; deploy it with the updated code to disable any previously deployed version. Existing Firebase order records remain available for the admin's historical order management.

Run storefront and backend tests with `npm test`. Live Firebase and WhatsApp behavior requires your own configured project and owner WhatsApp account; this repository does not include credentials and tests do not send real WhatsApp messages.

### Optional Order-Shipped Notifications

For existing Firebase order records, set `VITE_ORDER_SHIPPED_NOTIFICATION_URL` to an HTTPS backend endpoint to send a notification when an admin saves an order as shipped. The app sends a `POST` request with a Firebase ID token in the `Authorization` header and an `Idempotency-Key` header. The JSON body contains `event: "order_shipped"`, `orderId`, `courierCompany`, `trackingNumber`, and `shipmentDate`.

The endpoint must verify the Firebase token and admin privileges, retrieve the order/customer contact securely by `orderId`, and send the configured email or SMS. It should deduplicate requests by the idempotency key. No notification is sent when the endpoint URL is unset; do not put notification-provider secrets in frontend environment variables.

---

## Free-Tier Deployment

```bash
npm run build
```

Deploy the `dist/` output to **Firebase Hosting**, **Vercel**, or **Netlify** (all include generous free tiers and SPA rewrite support).
