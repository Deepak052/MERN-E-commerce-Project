# ShopSphere Enterprise E-Commerce Platform Documentation

Welcome to the **ShopSphere** Enterprise Engineering Documentation. This guide details the architecture, directory layout, database schema designs, security models, role-based access control, scaling roadmaps, deployment configurations, and integration plans for the upgraded platform.

---

## 1. Directory Structure

The repository is structured as a clean, modular monorepo, keeping all elements of the service isolated yet unified for developer onboarding.

```
shopsphere/
  ├── backend/                          # Express API Service
  │     ├── Dockerfile                  # Container build config
  │     ├── src/
  │     │    ├── config/                # DB connections, Redis/Kafka adapters
  │     │    ├── middleware/            # Auth guards, permission evaluators, CORS
  │     │    ├── models/                # Flat Mongoose database schemas
  │     │    ├── modules/               # Self-contained domain-driven feature modules
  │     │    │     └── product/
  │     │    │           ├── controllers/
  │     │    │           ├── services/
  │     │    │           └── repositories/
  │     │    ├── seed/                  # Seeding scripts (Superadmin & RBAC Permissions)
  │     │    ├── utils/                 # Standardized response macros, Winston logger
  │     │    └── server.js              # Application entry point
  │     └── logs/                       # Rotatable file logs (info, error, audit, etc.)
  ├── frontend-store/                   # Storefront React Application
  ├── frontend-partner/                 # Administrative Dashboard React Application
  │     └── src/
  │          ├── components/            # Route guards, permission boundary widgets
  │          └── pages/
  │               └── AdminConsole.jsx  # Main permission-driven administrative cockpit
  ├── docs/                             # Advanced API and integration specs
  ├── docker-compose.yml                # Monorepo container deployment config
  └── project.md                        # Enterprise System Architecture (This file)
```

---

## 2. System Architecture

ShopSphere uses a layered architecture utilizing Dependency Injection and Repository-Service-Controller isolation to maintain modularity.

```mermaid
graph TD
    User([Customer/Admin]) -->|HTTPS| Nginx[NGINX Reverse Proxy]
    Nginx -->|Reverse Proxy| FE_Store[Vite Storefront Port 5173]
    Nginx -->|Reverse Proxy| FE_Admin[Vite Admin Panel Port 5175]
    Nginx -->|REST APIs| BE_Express[Express API Port 5000]
    
    subgraph Express Application Layer
        BE_Express --> Controllers[Controllers Layer]
        Controllers --> Services[Business Services]
        Services --> Repositories[Data Repositories]
    end
    
    subgraph Data & Event Layer
        Repositories --> DB[(MongoDB Database)]
        Repositories -->|Scaffolded Caching| Redis[(Redis Cache)]
        Services -->|Scaffolded Events| Kafka{Kafka / Queue Broker}
    end
```

---

## 3. Database ER Diagram

The database uses MongoDB schemas. Unique and compound indexes are defined to maximize search and fetch efficiency.

```mermaid
erDiagram
    ADMIN_USER {
        ObjectId id PK
        string name
        string email UK
        string role
        ObjectId roleRef FK
        string_array permissions
        boolean isActive
    }
    
    ROLE {
        ObjectId id PK
        string name UK
        ObjectId_array permissions FK
        string description
        boolean isSystem
    }
    
    PERMISSION {
        ObjectId id PK
        string name UK
        string resource
        string action
    }
    
    PRODUCT {
        ObjectId id PK
        string name
        string slug UK
        ObjectId category FK
        ObjectId brand FK
        number price
        number discountPrice
        number stock
        media_array media
        object variants
        object dimensions
    }
    
    CATEGORY {
        ObjectId id PK
        string name UK
        string slug UK
        ObjectId parentCategory FK
        string description
        number sortOrder
    }
    
    ORDER {
        ObjectId id PK
        string orderNumber UK
        ObjectId user FK
        array items
        object shippingAddress
        number totalPrice
        boolean isPaid
        string status
    }
    
    ROLE ||--o{ PERMISSION : holds
    ADMIN_USER }o--|| ROLE : assigned
    PRODUCT }o--|| CATEGORY : categorized
    ORDER ||--o{ PRODUCT : contains
```

---

## 4. Permission Matrix

Access permissions are checked at both the backend Express router layer and the React client sidebar/route layer.

| Resource | Action | SuperAdmin | Admin | Employee |
|---|---|---|---|---|
| **Products** | `view`, `create`, `update`, `delete` | ✅ (Implicit) | ✅ (Implicit) | 🔐 Custom Checkbox |
| **Categories** | `view`, `create`, `update`, `delete` | ✅ (Implicit) | ✅ (Implicit) | 🔐 Custom Checkbox |
| **Orders** | `view`, `update`, `refund`, `cancel` | ✅ (Implicit) | ✅ (Implicit) | 🔐 Custom Checkbox |
| **Coupons** | `view`, `create`, `update`, `delete` | ✅ (Implicit) | ✅ (Implicit) | 🔐 Custom Checkbox |
| **Staff Access** | `view`, `create`, `update`, `delete` | ✅ (Implicit) | 🔐 (Cannot see SuperAdmin) | ❌ Denied |
| **Settings** | `view`, `update` | ✅ (Implicit) | ❌ Denied | ❌ Denied |

---

## 5. Frontend Store (Customer Portal) Functionality

The storefront frontend (`frontend-store`) is a highly responsive web application built with React, Vite, and TailwindCSS. It provides the following functionalities in detail:

### A. Dynamic Layout Rendering
- **Homepage Engine (`Home.jsx`):** Fetches the layout metadata on mount from `/api/layout/home`. It processes sliders, visual category circles, navigation grids, and promotional banners dynamically.
- **Dynamic Banners:** Adapts layouts to match current marketing schedules. Banners hide automatically if expired or if no layout is seeded.

### B. Catalog Browsing & Nested Categories
- **Infinite Category Trees (`Categories.jsx`):** Parses the parent-child relationships of categories to render subcategories and children in recursive, collapsable structures.
- **Dynamic Search & Multi-Filters (`Search.jsx`):** Real-time product search powered by URL query parameters. Customers can filter listings by minimum and maximum prices, category slugs, active brands, and sort results by date or popularity.

### C. Enterprise Product Details & Variants Selector
- **Variant Grid Engine (`ProductDetails.jsx`):** Inspects the nested variant schema (`v.attributes`). Customers can select different combinations (e.g. Color, Size, RAM, Storage). 
- **Dynamic Re-pricing:** Selecting a variant instantly updates the displayed retail price, active SKU number, and available stock levels.
- **Media Gallery:** Supports image slider widgets displaying alt text, YouTube embeds, and WebP product photos.
- **Specification Tables:** Renders key-value custom attributes dynamically based on product database specifications.

### D. User Feedback & Reviews
- **Ratings System:** Shows average ratings and total comments count.
- **Submitting Reviews:** Customers who are logged in can write comments and submit 1-5 star ratings, instantly updating the product's ratings average using backend calculation hooks.

### E. Shopping Cart, Wishlist & Checkout Gate
- **Persistent Caching:** Carts and wishlists are cached locally in the browser for guest users.
- **Automatic Sync & Merge:** Upon user sign-in, guest carts are merged with database records.
- **Secure Checkout Gate (`Checkout.jsx`):** Gated by auth boundaries. Customers can input billing/shipping addresses and select delivery slots.
- **Coupon Validation Engine:** Applies discounts based on minimum cart values, active periods, and individual user limits.
- **Razorpay Checkout Overlay:** Integrates Razorpay modal overlay for secure merchant card or UPI processing.

---

## 6. Frontend Partner (Admin Console) Functionality

The admin panel frontend (`frontend-partner`) serves as a unified admin console running at `http://localhost:5175`.

### A. Dynamic Sidebar & Access Guards
- **Dynamic Sidebar Menu:** The console sidebar hides or displays buttons (Dashboard, Products, Categories, Orders, Coupons, Staff Access, Settings) dynamically based on the role and permissions list in the user profile.
- **API & View Protection (`PermissionGuard.jsx`):** React router paths are wrapped inside route-guard boundaries. Direct URLs and action buttons are hidden and disabled if the user lacks the specific action permission (e.g., `products:delete`).

### B. Advanced Role & Staff Management
- **Staff Access Cockpit (`AdminConsole.jsx`):** 
  - **Superadmins** can create other Admin and Employee accounts, manage all store parameters, payment gateway configurations, and view administrative logs.
  - **Admins** can create and configure Employee accounts, toggle their active state, and manage catalog data. They are blocked from seeing Superadmin accounts or modifying credentials.
  - **Granular Permissions Checklist:** When creating an employee, admins check specific permissions checkboxes (e.g. `products:create`, `orders:refund`, `coupons:delete`) which bind the roles dynamically.

### C. Catalog & Content Management
- **Products Catalog & Variants CRUD:** Add and update catalog details, define specification maps, and configure variant combinations (SKU, barcode, stocks, and pricing).
- **Categories Directory:** Configure recursive parent-child categorizations, customize category slugs, and upload SEO descriptions and visual banners.
- **Brands & Attributes Manager:** Admin-configurable brand banners and global custom attributes (e.g. size ranges, author, display type) list.

### D. Settings & Integration Configs
- **Razorpay Keys Manager:** Superadmins can save and update Razorpay credentials (stored encrypted at rest on the database).
- **Audit Logging History:** Superadmins can inspect the system audit history showing which actor changed which resource at what time.

---

## 7. Deployment Guide & Integration

### Prerequisites
- Node.js v18+
- MongoDB v6+
- Redis (Optional, scaffold-ready)

### Quick Start (Local Development)
1. Clone the repository.
2. In `backend/`, copy `.env.example` to `.env` and fill in:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/shopsphere
   JWT_SECRET=YourSuperSecureSecretKey
   ```
3. Run `npm install` inside `backend/`, `frontend-store/`, and `frontend-partner/`.
4. Run `npm run dev` in each folder to spin up development portals.

### Containerized Deployment (Docker)
Ensure Docker and Docker Compose are installed. Spin up MongoDB, Redis, and the backend service by executing in the root folder:
```bash
docker-compose up --build -d
```

---

## 8. Coding Standards & Future Upgrades

### Dependency Injection (DI)
All business logic is isolated inside services (`ProductService.js`) which receive database interfaces (`ProductRepository.js`) in their constructors. This prevents direct controller coupling.

### Caching Architecture (Redis Integration)
To enable Redis caching, simply toggle `REDIS_ENABLED=true` in environment settings. The caching layer in `backend/src/config/redis.js` will automatically redirect repository query caches to the Redis instance.

### Messaging Architecture (Kafka Integration)
To start publishing checkout events or inventory triggers to Kafka message brokers, set `KAFKA_ENABLED=true` and config your broker list. The event dispatcher in `backend/src/config/kafka.js` will publish messages asynchronously without halting main thread loops.
