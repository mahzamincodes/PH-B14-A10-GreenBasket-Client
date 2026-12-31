# GreenBasket – Smart Grocery Marketplace & Delivery System

GreenBasket is a full-stack grocery marketplace and delivery management platform designed to make online grocery shopping easier and more convenient. It connects customers with multiple grocery stores through a centralized marketplace.

Customers can browse grocery products, manage their shopping carts, place orders, and pay securely online. Store managers can manage their assigned stores, products, inventory, and orders. Administrators can oversee marketplace activities, manage store managers, and monitor transactions.

The platform also includes an AI-powered grocery assistant to help customers with grocery-related questions and product recommendations.

## Live Links

- **Live Website:** [GreenBasket](https://greenbasket-client-nu.vercel.app)
- **Backend API:** [GreenBasket Server](https://greenbasket-server-dnky.onrender.com)
- **Client Repository:** [GitHub](https://github.com/mahzamincodes/PH-B14-A10-GreenBasket-Client)
- **Server Repository:** [GitHub](https://github.com/mahzamincodes/PH-B14-A10-GreenBasket-Server)

## Project Overview

GreenBasket provides a multi-store grocery marketplace with three primary user roles:

- **Customer:** Browse products, manage carts, place orders, make payments, and track orders.
- **Store Manager:** Manage an assigned store, its products and inventory, and process store orders.
- **Administrator:** Manage store managers and monitor overall marketplace activities and transactions.

## Key Features

### Customer Features

- Browse grocery products from multiple stores.
- Explore products by category.
- Search products by name.
- Filter and sort products.
- Navigate paginated product results.
- View detailed product information.
- Add products to the shopping cart.
- Increase, decrease, and remove cart items.
- View cart summary and checkout costs.
- Enter delivery information during checkout.
- Place grocery orders.
- Pay securely through Stripe.
- View order history and order details.
- Track order status.
- Cancel eligible orders.
- Manage personal profile.
- Register and log in using email and password.
- Sign in with Google.
- Reset forgotten passwords.

### AI Grocery Assistant

- AI-powered grocery assistance using Google Gemini.
- Get grocery product recommendations.
- Discover alternative grocery products.
- Ask grocery-related questions.
- Receive assistance with grocery shopping decisions.
- Interact through an integrated assistant interface.

### Store Manager Features

- Access the assigned grocery store.
- View store-specific dashboard statistics.
- Monitor product and inventory information.
- View products belonging to the assigned store.
- Add new grocery products.
- Upload product images using Cloudinary.
- Edit existing products.
- Delete products.
- Manage product prices and discounts.
- Monitor stock availability.
- View incoming orders from the assigned store.
- Update store-specific order statuses.
- Monitor completed orders and store sales.
- Manage personal profile.

### Administrator Features

- Access the administrator dashboard.
- View marketplace overview statistics.
- Monitor customers and store managers.
- Monitor stores and products.
- View order statistics.
- Monitor pending and delivered orders.
- Manage store managers.
- Assign store managers to grocery stores.
- Activate and deactivate store managers.
- View marketplace transactions.
- Monitor transaction IDs, order numbers, customers, amounts, and payment statuses.
- Manage administrator profile.

### Authentication and Security

- Email and password authentication.
- Google OAuth authentication.
- Role-based access control.
- Protected routes and dashboard access.
- Separate permissions for customers, store managers, and administrators.
- Secure authentication sessions.
- Password reset functionality.
- Server-side authorization for protected operations.
- Store-specific data access restrictions.

### Payment and Order Management

- Stripe online payment integration.
- Payment success, failure, and cancellation handling.
- Secure payment processing.
- Transaction record management.
- Payment status updates.
- Order creation and management.
- Multi-store order management.
- Store-specific order status tracking.
- Customer order history.
- Cart clearing after successful payment.

### User Interface and Experience

- Responsive design for desktop, tablet, and mobile devices.
- Modern grocery marketplace interface.
- Interactive product cards.
- Smooth UI animations.
- Loading indicators and skeleton states.
- Checkout loading states.
- Custom 404 page.
- Error handling and user-friendly notifications.
- Empty states for unavailable data.
- Toast notifications.

## Technologies Used

### Frontend

| Technology | Purpose |
|---|---|
| Next.js | React framework |
| React | User interface |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| Motion | UI animations |
| Lucide React | Icons |
| Sonner | Toast notifications |
| Better Auth | Authentication |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend API framework |
| TypeScript | Type safety |
| MongoDB | Database |
| Better Auth | Authentication |
| Stripe | Online payment processing |
| Cloudinary | Image hosting |
| Multer | File upload handling |
| Resend | Email delivery |
| Google Gemini | AI assistant |
| CORS | Cross-origin resource sharing |
| dotenv | Environment configuration |

## NPM Packages

### Client Dependencies

| Package | Purpose |
|---|---|
| `next` | Next.js framework |
| `react` | UI library |
| `react-dom` | React DOM rendering |
| `better-auth` | Authentication |
| `@better-auth/mongo-adapter` | MongoDB authentication adapter |
| `mongodb` | MongoDB driver |
| `lucide-react` | Icon library |
| `motion` | Animation library |
| `sonner` | Toast notifications |

### Client Development Dependencies

| Package | Purpose |
|---|---|
| `typescript` | TypeScript support |
| `tailwindcss` | CSS framework |
| `@tailwindcss/turbopack` | Tailwind integration |
| `eslint` | Code linting |
| `eslint-config-next` | Next.js ESLint configuration |
| `@types/node` | Node.js type definitions |
| `@types/react` | React type definitions |
| `@types/react-dom` | React DOM type definitions |

### Server Dependencies

| Package | Purpose |
|---|---|
| `express` | API framework |
| `mongodb` | Database driver |
| `better-auth` | Authentication |
| `@better-auth/mongo-adapter` | MongoDB authentication adapter |
| `@google/genai` | Google Gemini integration |
| `stripe` | Payment processing |
| `cloudinary` | Image management |
| `multer` | File uploads |
| `resend` | Email delivery |
| `cors` | Cross-origin resource sharing |
| `dotenv` | Environment variables |
| `@types/node` | Node.js type definitions |

### Server Development Dependencies

| Package | Purpose |
|---|---|
| `typescript` | TypeScript support |
| `tsx` | TypeScript development runner |
| `@types/express` | Express type definitions |
| `@types/cors` | CORS type definitions |
| `@types/multer` | Multer type definitions |

## Project Structure

```text
GreenBasket/
│
├── greenbasket-client/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── contexts/
│   │   └── lib/
│   ├── package.json
│   └── .env.local
│
└── greenbasket-server/
    ├── src/
    │   ├── modules/
    │   ├── scripts/
    │   └── index.ts
    ├── package.json
    └── .env
```

## Installation and Setup

### Prerequisites

Make sure the following tools are installed:

- Node.js
- npm
- MongoDB database
- Git

### 1. Clone the Client Repository

```bash
git clone https://github.com/mahzamincodes/PH-B14-A10-GreenBasket-Client.git

cd PH-B14-A10-GreenBasket-Client

npm install
```

### 2. Configure Client Environment Variables

Create a `.env.local` file in the client root directory.

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Use the deployed backend URL for production:

```env
NEXT_PUBLIC_API_URL=https://greenbasket-server-dnky.onrender.com
```

### 3. Run the Client

```bash
npm run dev
```

The client will be available at:

`http://localhost:3000`

### 4. Clone the Server Repository

Open another terminal:

```bash
git clone https://github.com/mahzamincodes/PH-B14-A10-GreenBasket-Server.git

cd PH-B14-A10-GreenBasket-Server

npm install
```

### 5. Configure Server Environment Variables

Create a `.env` file in the server root directory and configure the required credentials.

```env
PORT=5000

DB_USER=your_mongodb_username
DB_PASS=your_mongodb_password

BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:5000

CLIENT_URL=http://localhost:3000

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL=your_resend_sender_email

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

GEMINI_API_KEY=your_gemini_api_key
```

**Important:** These are example variable names and local development values. Keep all real credentials private. Never commit `.env` or `.env.local` files to GitHub.

### 6. Run the Server

```bash
npm run dev
```

The backend will run at:

`http://localhost:5000`

## Available Scripts

### Client

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

### Server

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Compile TypeScript |
| `npm run start` | Start the production server |
| `npm run seed` | Run the product seed script |

## Deployment

GreenBasket is deployed using the following services:

| Application | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Product Images | Cloudinary |
| Online Payments | Stripe |

**Production URLs:**

- Frontend: https://greenbasket-client-nu.vercel.app
- Backend: https://greenbasket-server-dnky.onrender.com

## Security Notes

- Environment variables are used for sensitive credentials.
- Secret API keys should remain on the server.
- Protected operations require authentication and authorization.
- Role-based access restrictions are enforced for dashboard operations.
- Store managers are restricted to their assigned store.
- Stripe handles online payment processing.

## Author

**Mahzamin Khan**

- GitHub: [mahzamincodes](https://github.com/mahzamincodes)
- LinkedIn: [Mahzamin Khan](https://www.linkedin.com/in/mahzamin-khan-23877b275/)

---

**GreenBasket – Making Grocery Shopping Smarter and Easier.**