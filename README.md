# 🌐 ShopSphere Enterprise - Global SaaS Platform Documentation

Welcome to the **ShopSphere Enterprise** repository. ShopSphere is a production-grade, white-label, multi-tenant e-commerce SaaS platform built on the MERN stack. It leverages concurrency-safe request-scoped storage, automated query-level data filtering, database-only transactional onboarding pipelines, and a strict layered architecture to support multiple independent client stores (Partners) from a single code base.

---

## 🏗️ Multi-Tenant Ecosystem Architecture

ShopSphere segregates storefront actions, merchant control dashboards, and SaaS plan administration into dedicated, independent React frontends. All clients communicate with a unified, context-aware Express API gateway.

```mermaid
graph TD
    %% Clients
    Store[frontend-store: Dynamic Customer Front] -->|REST APIs + JWT| API[backend: Express v1 API Gateway]
    Partner[frontend-partner: Unified Workspace] -->|REST APIs + JWT| API

    %% Request Processing Context
    API -->|tenantResolver Middleware| ALS[AsyncLocalStorage context]
    ALS -->|Binds tenantId & profiles| Mongoose[Mongoose Query Pre-Hooks]
    Mongoose -->|Isolates reads/writes| DB[(MongoDB database)]

    %% External Interfaces
    API -->|Images Storage| Cloudinary[Cloudinary CDN]
    API -->|Payments Processing| Stripe[Stripe / Razorpay]
```

---

## 📂 Root Workspace Structure

The repository is organized as an enterprise-oriented multi-module workspace:

```
Shopsphere/
├── backend/                  # REST API v1 micro-service (Express + Node)
│   ├── src/
│   │   ├── config/           # Database connections and client initializers
│   │   ├── context/          # Concurrency-safe request context (AsyncLocalStorage)
│   │   ├── middleware/       # Tenant resolver, JWT auth guards, and RBAC middleware
│   │   ├── routes/           # Versioned routes gateway namespaces
│   │   ├── controllers/      # Handlers formatting HTTP inputs/outputs
│   │   ├── services/         # Orchestrated business logic (Provisioning, Limits, Tokens)
│   │   ├── models/           # Separated Platform and Tenant-scoped schemas
│   │   ├── plugins/          # Global Mongoose query-filtering plugins
│   │   ├── utils/            # Integration testing verification scripts
│   │   └── server.js         # API gateway bootstrap script
│   └── package.json          # Node scripts and server dependencies
├── frontend-store/           # White-label storefront client
├── frontend-partner/         # Unified workspace (SuperAdmin `/admin` and Merchant `/store` console)
├── shared/                   # Shared type definitions and constants
├── docker/                   # Deployment containers profiles
└── nginx/                    # Reverse-proxy reverse maps
```

---

## 🛡️ Core SaaS Engineering Patterns

### 1. Concurrency-Safe Request Scoping
To prevent cross-tenant data leaks during concurrent queries, the platform uses Node's native `AsyncLocalStorage` inside `tenantContext.js` instead of storing tenant identifiers on global variables or Mongoose connection instances.
* **[tenantResolver.js](file:///d:/Programming/Practice/Shopsphere/backend/src/middleware/tenantResolver.js)**: Runs on every API request, extracts the store subdomain or host, queries verification parameters in the database, and binds `tenantId` to the execution stack context.
* **[mongooseTenantPlugin.js](file:///d:/Programming/Practice/Shopsphere/backend/src/plugins/mongooseTenantPlugin.js)**: Automatically appends `{ tenantId }` checks to Mongoose read/write/update query hooks, preventing manual filtering mistakes. Supports `bypassTenantFilter` query options for platform-wide admin reports.

### 2. Separated Database Schemas
* **Platform Models (Global SaaS Metadata)**:
  * `Tenant`: Branding configurations, active features dictionary, subdomains.
  * `Domain`: Maps primary and custom domains to verified tenants.
  * `Plan`: SaaS tier pricing, limitations (max products, employees, orders), and module accesses.
  * `Subscription`: Stores subscription status, billing cycles, and expiry dates.
  * `Permission`: Global platform action definitions.
  * `UserSession`: Database session logging to enforce token revocation.
* **Tenant Models (Isolated via `tenantId`)**:
  * `Role`: Tenant-scoped custom roles linking to arrays of permission IDs.
  * `PartnerProfile` & `EmployeeProfile`: Segregated business profiles.
  * `Product`, `Category`, `Order`, `Banner`, `Theme`.

### 3. Transactional Onboarding (Provisioning)
Onboarding a new client requires multiple database registrations. **[TenantProvisioningService.js](file:///d:/Programming/Practice/Shopsphere/backend/src/services/tenantProvisioningService.js)** wraps these operations in a single transactional transaction:
```
Create Tenant → Map Subdomain → Bind Plan Subscription → Register Partner Admin → Seed Theme & Banners → Seed Category → Onboarding Complete
```
* **Self-Healing Driver**: On local environments running standalone MongoDB instances (without replica set clustering), the service automatically catches transaction errors and falls back to executing sequential writes safely.

---

## ⚡ Global Installation & Local Setup

### 📋 Prerequisites
* [Node.js](https://nodejs.org/) (v18 or higher)
* [MongoDB](https://www.mongodb.com/) (Local server active, or Atlas URI)

---

### 🏃‍♂️ Running the Applications

#### 1. Backend Setup
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install server dependencies:
   ```bash
   npm install
   ```
3. Set your local configuration in `backend/.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/shopsphere
   JWT_SECRET=your_jwt_signing_key
   SUPERADMIN_EMAIL=system@shopsphere.com
   SUPERADMIN_PASSWORD=sysadmin123
   ```
4. Start the API gateway:
   ```bash
   npm run dev
   ```

#### 2. Running Verification Integration Tests
The backend contains automated integration verification tests. Run these commands in separate terminals to verify query isolation and onboarding:

```bash
# Verify AsyncLocalStorage concurrency query scoping
node src/utils/verifyTenancy.js

# Verify automated one-click tenant provisioning transaction boundaries and limits
node src/utils/verifyProvisioning.js
```

#### 3. Client Portals Startup
Launch Vite HMR servers for each frontend client:

##### Storefront (`/frontend-store`)
```bash
cd frontend-store && npm install && npm run dev
```
*(Live at `http://localhost:5173`)*

##### Partner & SuperAdmin Portal (`/frontend-partner`)
```bash
cd frontend-partner && npm install && npm run dev
```
*(Live at `http://localhost:5175`. Log in as superadmin via `system@shopsphere.com` or partner admin/employee to access role-gated areas `/admin` and `/store`)*
