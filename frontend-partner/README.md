# 🏪 ShopSphere Vendor Portal

The **ShopSphere Vendor Portal** is a dedicated, production-ready frontend client built for merchants to manage their stores, track revenue, list new products, and handle customer orders. It serves as an autonomous portal within the ShopSphere Enterprise ecosystem, separated from the customer-facing storefront and administrative control panels to optimize performance and scope.

---

## 🎨 Technology Stack
* **Core Library**: React (v19)
* **Build System & Tooling**: Vite with Fast HMR
* **State Management**: Redux Toolkit & React-Redux (handling Auth, Product, and Order slices)
* **Styling**: Tailwind CSS (v4)
* **Icons**: React Icons (Fi icon set)
* **Charts & Data Visualization**: Chart.js & React-Chartjs-2
* **Notifications**: React Hot Toast
* **HTTP Client**: Axios (pre-configured with Bearer JWT Interceptor)

---

## 🏗 System & Directory Structure

```
frontend-vendor/
├── public/                 # Static assets
├── src/
│   ├── assets/             # Images and logos
│   ├── components/         # Reusable dashboard and layout elements
│   │   └── ProtectedRoute.jsx # Vendor auth guards
│   ├── pages/              # Primary views/routes
│   │   ├── VendorDashboard.jsx # Core analytics and tabs
│   │   ├── VendorLogin.jsx     # Merchant sign-in
│   │   └── VendorRegister.jsx  # Store onboarding application
│   ├── redux/              # Global state store
│   │   ├── store.js            # Configuration of slices
│   │   ├── vendorAuthSlice.js  # Credentials, login/register thunks, storage
│   │   ├── vendorOrderSlice.js # Order tracking & status updates thunks
│   │   └── vendorProductSlice.js # CRUD operations for vendor products
│   ├── services/
│   │   └── api.js              # Axios instance configuration & interceptors
│   ├── App.css             # Main stylesheet
│   ├── App.jsx             # React router configuration and root routes
│   ├── index.css           # Tailwind base, components, utilities, and scrollbar styles
│   └── main.jsx            # Redux Provider, DOM Mount, React StrictMode
├── package.json            # Scripts and dependencies
└── vite.config.js          # Vite Bundler settings
```

---

## 🚀 Step-by-Step Vendor Onboarding Flow

To participate as a seller in the ShopSphere network, merchants follow a structured security-gate pipeline:

```mermaid
graph TD
    User[Registered Customer] -->|Apply to become Vendor| ApplyPage[VendorRegister Page]
    ApplyPage -->|POST /api/vendors/apply| DB[(VendorProfile Draft)]
    DB -->|Review Application| Admin[Admin/Superadmin Dashboard]
    Admin -->|Approve: PUT /api/vendors/:id/approve| Approved[(User Role -> 'vendor')]
    Approved -->|Access Portal| Login[VendorLogin Page]
    Login -->|POST /api/auth/vendor/login| Dashboard[VendorDashboard]
```

1. **Submit Application**: Users fill in their `Store Name` and `Store Description` on the **Become a Vendor** page (`/vendor/register`). This hits `POST /api/vendors/apply` to register a draft profile.
2. **Admin Approval**: Platform administrators verify applications and promote the user from `customer` to `vendor` via `PUT /api/vendors/:id/approve`.
3. **Authentication**: Approved merchants log in through the **Vendor Portal Login** (`/vendor/login`) using their credentials, receiving a signed JWT with `vendor` claims.
4. **Operations**: Vendors land on the **Vendor Hub** (`/vendor`), where they can access their store analytics, edit settings, manage inventory, and fulfill orders.

---

## 📖 Feature Breakdown & Code Architecture

### 🔑 Authentication & Routing
* **[App.jsx](file:///d:/Programming/Practice/Shopsphere/frontend-vendor/src/App.jsx)**: Defines client routes. All dashboard interactions are routed through a client-side auth guard.
* **[ProtectedRoute.jsx](file:///d:/Programming/Practice/Shopsphere/frontend-vendor/src/components/ProtectedRoute.jsx)**: Checks Redux auth state. If no user is authenticated or the role is not `vendor`, it redirects to `/vendor/login` while preserving location state for seamless redirecting after sign-in.
* **[VendorLogin.jsx](file:///d:/Programming/Practice/Shopsphere/frontend-vendor/src/pages/VendorLogin.jsx)**: Features fields for Email and Password, dispatches `vendorLogin` async thunk, and provides error reporting via React Hot Toast.
* **[VendorRegister.jsx](file:///d:/Programming/Practice/Shopsphere/frontend-vendor/src/pages/VendorRegister.jsx)**: Onboarding form for submitting seller requests to the admin panel.

### 📊 Vendor Hub Dashboard (`/vendor`)
* **[VendorDashboard.jsx](file:///d:/Programming/Practice/Shopsphere/frontend-vendor/src/pages/VendorDashboard.jsx)**: Implements tabbed navigation:
  * **Overview**: Renders aggregate sales counters, active products, pending orders, and a responsive chronological revenue line-graph utilizing `Chart.js` with sleek animations and customized grid layouts.
  * **My Products**: Renders a table of the vendor's products fetched via Redux, featuring price, stock, approval status (`Approved`/`Pending`), and edit buttons.
  * **Orders**: Renders client purchase history that impacts vendor inventory.
  * **Store Settings**: Form to customize store profile details (Store Name & Description).

### ⚡ Redux State Slices (`src/redux/`)
1. **[vendorAuthSlice.js](file:///d:/Programming/Practice/Shopsphere/frontend-vendor/src/redux/vendorAuthSlice.js)**:
   * Synchronously hydrates state using credentials from `localStorage`.
   * Houses async thunks `vendorLogin` and `vendorRegister` mapping auth responses.
2. **[vendorProductSlice.js](file:///d:/Programming/Practice/Shopsphere/frontend-vendor/src/redux/vendorProductSlice.js)**:
   * Fetches vendor-only products.
   * Manages CRUD actions (`createVendorProduct`, `updateVendorProduct`, `deleteVendorProduct`) targeting MongoDB catalogs.
3. **[vendorOrderSlice.js](file:///d:/Programming/Practice/Shopsphere/frontend-vendor/src/redux/vendorOrderSlice.js)**:
   * Handles dispatching state updates for orders matching vendor inventories.

### 🔌 API Integration Details (`src/services/api.js`)
Configures a centralized Axios helper with an interceptor:
```javascript
api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && user.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});
```

#### Endpoints Integrated:
| Frontend Dispatch | Endpoint | Method | Scope | Notes |
|---|---|---|---|---|
| `vendorLogin` | `/api/auth/vendor/login` | POST | Public | Performs login; updates localStorage |
| `apply` | `/api/vendors/apply` | POST | Protected (Customer) | Registers vendor applicant details |
| `fetchVendorProducts` | `/api/vendors/products` | GET | Protected (Vendor) | Returns vendor's specific products |
| `createVendorProduct`| `/api/products` | POST | Protected (Vendor) | Form-data upload for adding items |
| `updateVendorProduct`| `/api/products/:id` | PUT | Protected (Vendor) | Updates product info & assets |
| `deleteVendorProduct`| `/api/products/:id` | DELETE | Protected (Vendor) | Deletes products |

> [!NOTE]
> **Developer To-Do / Integration Gap**:
> The `fetchVendorOrders` Redux thunk currently attempts to hit `GET /api/orders/vendor` and `updateVendorOrderStatus` attempts to hit `PUT /api/orders/:id/status`.
> * Currently, the backend `orderRoutes.js` file does not define a `/vendor` sub-route to fetch orders related specifically to a vendor's inventory.
> * The status update route `/:id/status` requires `adminMiddleware` rather than accepting the `vendor` role.
> * **Recommended Action**: Implement a vendor-specific order aggregation query in `orderController.js` and map the route to allow the `vendor` role.

---

## 🛠 Running the Vendor Client Locally

1. **Install Dependencies**:
   Navigate to the vendor client directory and install dependencies:
   ```bash
   cd frontend-vendor
   npm install
   ```

2. **Start Dev Server**:
   Launch Vite HMR server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` (or the terminal-indicated address) to interact with the application.

3. **Verify/Compile production bundles**:
   To bundle static HTML/JS output:
   ```bash
   npm run build
   ```
