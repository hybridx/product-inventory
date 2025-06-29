# Product Lifecycle Management (PLM) System

A modern, scalable Product Lifecycle Management platform built with Nuxt.js, following DRY and KISS principles.

## 🚀 Features

### 📊 Admin Interface (`/admin`)
- ✅ Product Management (CRUD operations)
- ✅ Version & Phase Tracking
- ✅ User Management with RBAC
- ✅ Activity Monitoring & Analytics
- ✅ Product Groups & Suites Management

### 🌐 User Interface (`/`)
- ✅ Interactive Gantt Chart Timeline
- ✅ Product Comparison & Filtering
- ✅ Multi-format Data Export (CSV, JSON, XML)
- ✅ Policy & Documentation Display
- ✅ Responsive Design with Nuxt UI

### 🔌 API Backend (`/api`)
- ✅ RESTful APIs for all entities
- ✅ Legacy API Compatibility (`/plccapi/lifecycle.json`, `/plccapi/lifecycle.xml`)
- ✅ Role-based Access Control
- ✅ Activity Logging & Auditing
- ✅ SQLite Database Integration

## 🏗️ Technology Stack

- **Frontend**: Nuxt.js 3, Vue 3, Nuxt UI, TailwindCSS
- **Backend**: Nuxt Server API routes
- **Database**: SQLite (easily migrable to other databases)
- **Validation**: Zod schemas
- **Authentication**: JWT with bcrypt
- **State Management**: Pinia
- **Charts**: Chart.js, Gantt Timeline Calendar
- **Testing**: Vitest

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run database migrations
npm run db:migrate

# Seed the database with sample data
npm run db:seed

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the user interface.
Open [http://localhost:3000/admin](http://localhost:3000/admin) for the admin interface.

## 🗂️ Project Structure

```
product-lifecycle-management/
├── components/           # Vue components
│   ├── admin/           # Admin-specific components
│   ├── ui/              # User interface components
│   └── shared/          # Shared components
├── pages/               # Nuxt pages (file-based routing)
│   ├── admin/           # Admin interface pages
│   └── index.vue        # User interface
├── server/              # Server-side code
│   ├── api/             # API routes
│   ├── db/              # Database utilities
│   └── middleware/      # Server middleware
├── layouts/             # Page layouts
├── stores/              # Pinia stores
├── types/               # TypeScript type definitions
├── utils/               # Utility functions
├── scripts/             # Database scripts
└── database.sqlite      # SQLite database file
```

## 🛡️ Security & Access Control

- Role-Based Access Control (RBAC)
- JWT Authentication
- Password Hashing with bcrypt
- Permission-based Route Guards
- Complete Audit Trail

## 📈 Key Capabilities

- **Comprehensive Lifecycle Management**: Complete product lifecycle from inception to end-of-life
- **Visual Timeline Representation**: Interactive Gantt charts with zoom and filtering
- **Multi-format Data Export**: CSV, JSON, XML export capabilities
- **Legacy API Compatibility**: Maintains backward compatibility with existing systems
- **Real-time Activity Tracking**: Monitor all system changes
- **Responsive Design**: Modern UI that works on all devices
- **Database Flexibility**: SQLite for development, easily migrable to PostgreSQL/MySQL for production

## 🧪 Development

```bash
# Run tests
npm run test

# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🔧 Database Management

```bash
# Run migrations (create tables)
npm run db:migrate

# Seed database with sample data
npm run db:seed
```

## 🌐 API Endpoints

### Core APIs
- `GET /api/products` - List products
- `POST /api/products` - Create product
- `GET /api/products/:id` - Get product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Legacy APIs (for backward compatibility)
- `GET /plccapi/lifecycle.json` - Legacy JSON format
- `GET /plccapi/lifecycle.xml` - Legacy XML format

## 📝 Contributing

1. Follow DRY (Don't Repeat Yourself) principles
2. Keep it Simple, Stupid (KISS)
3. Maintain backward compatibility
4. Write comprehensive tests
5. Document your changes

## 🔄 Migration Path

This system is designed to be easily migrated from SQLite to other databases:

1. **Development**: SQLite (current)
2. **Production**: PostgreSQL, MySQL, or other SQL databases
3. Update database connection in `server/db/index.ts`
4. Run migrations on new database
