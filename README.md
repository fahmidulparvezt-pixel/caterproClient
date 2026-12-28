# CaterPro Client

Frontend of CaterPro, a catering service management platform where customers book catering packages, managers handle bookings and admins oversee the system.

## Live Links

- Client: https://caterpro-client-gold.vercel.app
- Server API: https://caterproserver.onrender.com
- Server repository:https://github.com/fahmidulparvezt-pixel/caterproServer

The server runs on a free Render plan and sleeps when idle. Open the API link once and wait about a minute before testing.

## Test Accounts

| Role | Email | Password |
|---|---|---|
| Admin | YOUR-ADMIN-EMAIL | YOUR-ADMIN-PASSWORD |
| Manager | YOUR-MANAGER-EMAIL | YOUR-MANAGER-PASSWORD |
| Customer | YOUR-CUSTOMER-EMAIL | YOUR-CUSTOMER-PASSWORD |

Payments use the SSLCommerz sandbox, so no real money is charged.

## Features

- Browse packages with search, category and price filters, sorting and pagination
- Package details with gallery, menu and caterer information
- Email/password and Google login (BetterAuth with JWT)
- Role based dashboards for customers, managers and admins
- Booking flow: request, accept or reject, preparation, in progress, completed
- Booking details page with progress tracking
- Online payment with SSLCommerz (sandbox) after an event is completed
- Customer reviews for completed bookings
- AI chatbot that recommends packages from the database
- Admin tools: users and roles, categories, packages, bookings and transactions
- Responsive design

## Tech Stack

Next.js (App Router), JavaScript, Tailwind CSS, shadcn/ui, Framer Motion, Recharts, BetterAuth, MongoDB

## NPM Packages

- next, react, react-dom
- better-auth, mongodb
- tailwindcss, tw-animate-css
- shadcn/ui components (radix-ui, class-variance-authority, clsx, tailwind-merge)
- framer-motion, recharts
- lucide-react, react-icons
- sonner

## Getting Started

Run the CaterPro server first, then:

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Environment Variables

Create `.env.local` in the project root:

```
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
MONGODB_URI=
DB_NAME=caterpro
NEXT_PUBLIC_API_URL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

`NEXT_PUBLIC_API_URL` is the address of the running server.

## User Roles

New accounts are customers. An admin can change a user's role to manager or admin. Log out and log in again after a role change.