# TALLOW — Artisanal Indian Pickle E-Commerce

**Tagline:** *Authentic Taste. Premium Quality.*

TALLOW is a React + Vite + Tailwind CSS storefront with optional Firebase-backed customer accounts and Admin Dashboard for **Beef Pickle**, **Chicken Pickle**, and **Toona Fish Pickle**.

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
│   └── demoData.js      # Fixed local storefront catalog and settings when Firebase is unset
├── lib/
│   └── firebase.js      # Safe client-side Firebase App/Auth/Firestore/Storage init
├── pages/
│   ├── customer/        # Home, Shop, Category pages, Product Details, Cart, Checkout, Auth, Orders, Policies
│   └── admin/           # Admin Login, Dashboard, Products, Add/Edit Product, Categories, Orders, Customers, Inventory, Settings
├── services/            # Firestore, Auth, Storage and existing-order management
└── utils/               # Currency, date, stock & order status helpers
```

---

## Running Locally

```bash
npm install
npm run dev
```

The public catalog, cart, and WhatsApp checkout use the three canonical products and images packaged under `src/images`; they do not require Firebase. No sample products, demo customers, or fake orders are seeded. Firebase is only needed for customer accounts and the separate Admin features.

---

## Connecting Firebase (Production Setup)

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com/).
2. Enable **Authentication** → **Email/Password** and **Google** (Google is used for customer reviews).
3. Create a **Cloud Firestore** database.
4. Enable **Firebase Storage** for direct phone/desktop product image uploads.
5. Copy `.env.example` to `.env` and fill in your Firebase Web App config keys (`VITE_FIREBASE_*`).
6. Select your Firebase project in the Firebase CLI, store the existing support Gmail's App Password as a Cloud Functions secret, then deploy the backend, rules, indexes, and Storage rules:
   ```bash
   firebase use --add
   firebase functions:secrets:set REVIEW_EMAIL_APP_PASSWORD
   firebase deploy --only functions,firestore:rules,firestore:indexes,storage
   ```
   During deployment, set `REVIEW_SITE_URL` to the production HTTPS site origin when prompted. Cloud Functions use Node.js 22 in `us-central1` and require a Firebase project eligible for Functions deployment (typically the Blaze plan with billing enabled).
7. Create the Firebase Authentication account for `tallowpickles@gmail.com`, then grant that account Admin access by creating a document in Firestore at `admins/{YOUR_AUTH_UID}` (or setting the `admin: true` custom claim via Firebase Admin SDK). The application and database rules reject admin access for every other email address.

Customer checkout does not require sign-in. It submits a prefilled order request to the configured WhatsApp number and supports Cash on Delivery and UPI / Google Pay. No payment, new order, or stock change is written to Firebase. The `placeOrder` callable rejects requests; deploy the updated function to disable any previously deployed version. Existing Firebase order records remain available for the admin's historical order management.

Customer reviews require Firebase Google sign-in. New submissions are private and pending until an admin approves them from **Admin → Customer Reviews**. Only approved reviews are publicly readable; customer email addresses are not included in review records. Admins must manually confirm purchases against actual WhatsApp order details before marking a review as a verified purchase.

New review submissions trigger a server-side Gmail notification to the existing `settings/store.supportEmail`, falling back to the same shared support-email default used by the storefront when that Firestore field is not configured. No new recipient address or mail credential is added to frontend code. The function uses the configured Gmail App Password only in Cloud Functions, and links to `/admin/reviews` on `REVIEW_SITE_URL`. A private delivery marker and stable message ID suppress duplicate event deliveries. Use a separate Firebase test project and a real authenticated submission to verify inbox delivery; this repository does not contain Gmail credentials.

Run storefront and backend tests with `npm test`. Firebase credentials are not included. Tests validate WhatsApp message construction and review email formatting but do not send real messages.

### Vercel Deployment

Vercel builds the app with `npm run build` and serves the generated `dist/` directory. The included `vercel.json` rewrites direct SPA routes to `index.html`. The public storefront and WhatsApp checkout work without Firebase environment variables; configure Firebase only if deploying the customer account or Admin features.

### Optional Order-Shipped Notifications

For existing Firebase order records, set `VITE_ORDER_SHIPPED_NOTIFICATION_URL` to an HTTPS backend endpoint to send a notification when an admin saves an order as shipped. The app sends a `POST` request with a Firebase ID token in the `Authorization` header and an `Idempotency-Key` header. The JSON body contains `event: "order_shipped"`, `orderId`, `courierCompany`, `trackingNumber`, and `shipmentDate`.

The endpoint must verify the Firebase token and admin privileges, retrieve the order/customer contact securely by `orderId`, and send the configured email or SMS. It should deduplicate requests by the idempotency key. No notification is sent when the endpoint URL is unset; do not put notification-provider secrets in frontend environment variables.

---

## Free-Tier Deployment

```bash
npm run build
```

Deploy the `dist/` output to **Firebase Hosting**, **Vercel**, or **Netlify** (all include generous free tiers and SPA rewrite support).
