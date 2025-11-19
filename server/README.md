# MarketSquare Backend API

Multi-vendor e-commerce platform backend built with Node.js, Express, and MongoDB.

## Features

- **Multi-vendor marketplace** with subdomain-based storefronts
- **Role-based access control** (Super Admin, Admin, Vendor)
- **Vendor registration** with Paystack payment integration
- **Product approval workflow** for quality control
- **Referral code system** with discount tracking
- **Media management** with Cloudinary integration
- **Subdomain routing** for vendor stores
- **Promotions and ad placements**
- **Comprehensive API** with pagination and filtering

## Tech Stack

- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (access + refresh tokens)
- **Password Hashing:** bcrypt
- **File Upload:** Cloudinary
- **Payment:** Paystack
- **Validation:** Joi/Zod
- **Logging:** Winston + Morgan
- **Security:** Helmet, CORS, rate limiting

## Project Structure

```
server/
├── src/
│   ├── config/           # Configuration files
│   │   ├── env.js
│   │   ├── db.js
│   │   ├── cloudinary.js
│   │   ├── paystack.js
│   │   └── cors.js
│   ├── models/           # Mongoose models
│   │   ├── User.js
│   │   ├── Vendor.js
│   │   ├── Product.js
│   │   ├── Category.js
│   │   ├── Referral.js
│   │   └── ...
│   ├── controllers/      # Route controllers
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   │   ├── auth.js
│   │   ├── rbac.js
│   │   ├── validate.js
│   │   ├── error.js
│   │   └── ...
│   ├── utils/            # Utility functions
│   │   ├── jwt.js
│   │   ├── crypto.js
│   │   ├── apiResponse.js
│   │   └── ...
│   ├── seeds/            # Database seeders
│   │   ├── seedSuperAdmin.js
│   │   ├── seedCategories.js
│   │   └── index.js
│   └── server.js         # App entry point
├── package.json
├── .env.example
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- MongoDB instance
- Cloudinary account
- Paystack account

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd marketsquare/server
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/marketsquare

JWT_ACCESS_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret

PAYSTACK_SECRET_KEY=sk_test_...
PAYSTACK_PUBLIC_KEY=pk_test_...
PAYSTACK_WEBHOOK_SECRET=...

CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...

SEED_SUPERADMIN_EMAIL=admin@example.com
SEED_SUPERADMIN_PASSWORD=SecurePassword123!
```

### Database Setup

Run database seeds:

```bash
# Seed everything (super admin + categories + settings)
npm run seed

# Or seed individually
npm run seed:superadmin
npm run seed:categories
```

### Running the Server

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

### Testing

```bash
npm test
```

## API Documentation

### Base URL

```
http://localhost:5000/api
```

### Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <access_token>
```

### User Roles

- **super_admin** - Full system access
- **admin** - Manage assigned vendors and approve products
- **vendor** - Manage own storefront and products

### Key Endpoints

#### Authentication
- `POST /api/auth/register` - Register vendor (with payment)
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout

#### Vendors
- `GET /api/vendors` - List vendors (admin)
- `GET /api/vendors/me` - Get own vendor profile
- `PATCH /api/vendors/me` - Update vendor profile
- `PATCH /api/vendors/:id` - Suspend/activate vendor (super admin)

#### Products
- `GET /api/products` - List products
- `POST /api/products` - Create product (vendor)
- `PATCH /api/products/:id` - Update product
- `PATCH /api/products/:id/approve` - Approve product (admin)
- `PATCH /api/products/:id/reject` - Reject product (admin)

#### Categories
- `GET /api/categories` - List categories
- `POST /api/categories` - Create category (super admin)
- `PATCH /api/categories/:id` - Update category (super admin)
- `DELETE /api/categories/:id` - Delete category (super admin)

#### Storefront
- `GET /api/storefront/products` - General storefront products
- `GET /api/storefront/:subdomain/products` - Vendor storefront products

#### Referrals
- `GET /api/referrals` - List referral codes (super admin)
- `POST /api/referrals` - Create referral code (super admin)
- `GET /api/referrals/:code` - Public referral stats
- `PATCH /api/referrals/:id` - Update referral code (super admin)

#### Payments
- `POST /api/payments/initiate-registration` - Initialize vendor registration payment
- `POST /api/webhooks/paystack` - Paystack webhook handler

## Environment Variables

See `.env.example` for all available environment variables.

## Security Features

- JWT-based authentication with refresh tokens
- Password hashing with bcrypt
- Rate limiting on all routes
- CORS protection
- Helmet security headers
- Input sanitization
- SQL injection prevention
- XSS protection

## Payment Flow

1. Vendor submits registration form with referral code (optional)
2. Backend calculates fee with discount
3. Paystack payment is initialized
4. Vendor completes payment on Paystack
5. Webhook verifies payment
6. Vendor account is activated
7. Subdomain is generated and assigned

## Subdomain Routing

Vendors get unique subdomains:
- Main site: `example.com`
- Vendor store: `vendorname.example.com`

The subdomain middleware automatically resolves the vendor context.

## Error Handling

All errors follow a consistent format:

```json
{
  "success": false,
  "error": {
    "message": "Error message",
    "code": "ERROR_CODE",
    "details": {}
  }
}
```

## Logging

Logs are written to:
- `logs/error.log` - Error logs only
- `logs/combined.log` - All logs
- `logs/exceptions.log` - Uncaught exceptions
- `logs/rejections.log` - Unhandled rejections

## Database Models

- **User** - User accounts (all roles)
- **Vendor** - Vendor business profiles
- **Product** - Products with variants
- **Category** - Product categories
- **Referral** - Referral codes with tracking
- **Media** - Uploaded files metadata
- **Payment** - Payment transactions
- **Order** - Customer orders
- **AdminAssignment** - Admin-vendor assignments
- **Promotion** - Product promotions
- **AdPlacement** - Advertisement banners
- **Setting** - System settings
- **Subdomain** - Vendor subdomains
- **WebhookEvent** - Webhook event logs
- **AuditLog** - Audit trail

## Contributing

1. Create a feature branch
2. Make your changes
3. Write/update tests
4. Submit a pull request

## License

Proprietary - All rights reserved

## Support

For support, email support@marketsquare.com
