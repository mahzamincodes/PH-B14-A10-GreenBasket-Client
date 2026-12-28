# GreenBasket – Smart Grocery Marketplace & Delivery System

GreenBasket is a full-stack smart grocery marketplace and delivery management platform that provides a convenient online grocery shopping experience. It connects customers with multiple grocery stores through a centralized marketplace.

The platform includes dedicated dashboards for customers, store managers, and administrators. Customers can explore grocery products, manage shopping carts, place orders, and make online payments. Store managers can manage their assigned stores, products, inventory, and customer orders. Administrators can manage the marketplace and monitor its overall activities.

GreenBasket also includes an AI-powered grocery shopping assistant that helps customers discover products, plan shopping lists, explore meal suggestions, and get personalized grocery recommendations.

## Live Links

- **Live Website:** [GreenBasket](YOUR_CLIENT_LIVE_URL)
- **Server API:** YOUR_SERVER_API_URL

## Project Purpose

The main purpose of GreenBasket is to simplify online grocery shopping and improve grocery store management through a modern digital marketplace.

It provides:
- A convenient online shopping platform for customers.
- Independent store and inventory management for store managers.
- Centralized marketplace administration.
- Secure online payment and order management.
- AI-powered assistance for smarter grocery shopping.

## Key Features

### Customer Features
- Browse grocery products from multiple stores.
- Explore products by category.
- Search products by name.
- Filter products by category, availability, and discounts.
- Sort products and navigate paginated results.
- View detailed product information.
- Add products to the shopping cart.
- Increase, decrease, and remove cart items.
- View cart summary and order costs.
- Enter delivery information during checkout.
- Place grocery orders.
- Make secure online payments.
- View order history and order details.
- Track order status.
- Cancel eligible orders.
- Manage personal profile.
- Register and log in using email and password.
- Sign in with Google.
- Reset forgotten passwords.

### AI-Powered Grocery Shopping Assistant
- AI-powered grocery shopping assistance using Google Gemini.
- Get grocery product recommendations.
- Discover alternative products.
- Generate weekly grocery shopping lists.
- Receive meal and recipe suggestions.
- Get grocery quantity and unit recommendations.
- Ask general grocery-related questions.
- Receive product suggestions based on the available marketplace catalog.
- Interactive assistant interface with loading and error handling.

### Store Manager Features
- Access only the assigned grocery store.
- View store-specific dashboard statistics.
- Monitor total, available, low-stock, and out-of-stock products.
- View products belonging to the assigned store.
- Add new grocery products.
- Upload product images using Cloudinary.
- Edit existing products.
- Delete products.
- Manage product prices, discounts, and inventory.
- Monitor stock availability.
- View incoming orders from the assigned store.
- Update store-specific order statuses.
- Manage multi-store order processing.
- Monitor completed orders and store sales.
- Manage personal profile.

### Administrator Features
- Access the administrator dashboard.
- View marketplace overview statistics.
- Monitor total customers and store managers.
- Monitor total stores and products.
- View total orders and order statistics.
- Monitor pending and delivered orders.
- Manage store managers.
- Assign store managers to grocery stores.
- Activate and deactivate store managers.
- View marketplace transactions.
- Monitor transaction IDs, order numbers, customers, amounts, and payment statuses.
- Filter transaction records.
- Manage administrator profile.

### Authentication & Security
- Secure email and password authentication.
- Google OAuth authentication.
- Role-based access control.
- Protected routes and dashboard access.
- Separate permissions for customers, store managers, and administrators.
- Secure authentication sessions.
- Forgot password and reset password functionality.
- Server-side authorization for protected operations.
- Store-specific data access restrictions.

### Payment & Order Management
- Stripe online payment integration.
- Payment success, failure, and cancellation handling.
- Secure payment processing.
- Transaction record management.
- Payment status updates.
- Order creation and management.
- Multi-store order management.
- Store-specific order status tracking.
- Automatic overall order status management.
- Customer order history.
- Cart clearing after successful order placement.

### UI & User Experience
- Responsive design for desktop, tablet, and mobile.
- Modern grocery marketplace interface.
- Interactive product cards.
- Smooth UI animations.
- Loading indicators and skeleton states.
- Form submission and checkout loading states.
- Custom 404 page.
- Error handling and user-friendly notifications.
- Empty states for unavailable data.
- Toast notifications.

## Technologies Used

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- Motion
- Lucide React
- Sonner
- Better Auth

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB
- Better Auth
- Stripe
- Cloudinary
- Multer
- Resend
- Google Gemini API
- CORS
- dotenv

## NPM Packages Used

### Client Dependencies

| Package | Purpose |
|---|---|
| next | React framework |
| react | UI library |
| react-dom | React DOM rendering |
| better-auth | Authentication |
| @better-auth/mongo-adapter | MongoDB authentication adapter |
| mongodb | MongoDB database driver |
| lucide-react | Icon library |
| motion | UI animations |
| sonner | Toast notifications |

### Client Development Dependencies

| Package | Purpose |
|---|---|
| tailwindcss | Utility-first CSS framework |
| @tailwindcss/turbopack | Tailwind CSS integration |
| typescript | TypeScript support |
| eslint | Code linting |
| eslint-config-next | Next.js ESLint configuration |
| @types/node | Node.js type definitions |
| @types/react | React type definitions |
| @types/react-dom | React DOM type definitions |

### Server Dependencies

| Package | Purpose |
|---|---|
| express | Backend API framework |
| mongodb | MongoDB database driver |
| better-auth | Authentication |
| @better-auth/mongo-adapter | MongoDB authentication adapter |
| cors | Cross-origin resource sharing |
| dotenv | Environment variable management |
| cloudinary | Image hosting and management |
| multer | File upload handling |
| resend | Email delivery |
| stripe | Online payment integration |

### Server Development Dependencies

| Package | Purpose |
|---|---|
| typescript | TypeScript support |
| tsx | TypeScript execution and development |
| @types/express | Express type definitions |
| @types/cors | CORS type definitions |
| @types/multer | Multer type definitions |
| @types/node | Node.js type definitions |

## Project Structure

```text
B14-A10/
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
├── greenbasket-server/
│   ├── src/
│   │   ├── modules/
│   │   ├── scripts/
│   │   └── index.ts
│   ├── package.json
│   └── .env
│
└── README.md