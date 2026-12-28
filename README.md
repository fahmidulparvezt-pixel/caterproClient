# CaterPro Client

Frontend of CaterPro, a catering service management platform where customers book catering packages, managers handle bookings and admins oversee the system.

## Features

- Browse packages with search, category and price filters, sorting and pagination
- Package details with gallery, menu and caterer information
- Email/password and Google login (BetterAuth with JWT)
- Role based dashboards for customers, managers and admins
- Booking flow: request, accept or reject, preparation, in progress, completed
- Online payment with SSLCommerz (sandbox) after an event is completed
- AI chatbot that recommends packages from the database
- Responsive design

## Tech Stack

Next.js (App Router), JavaScript, Tailwind CSS, shadcn/ui, Framer Motion, Recharts, BetterAuth, MongoDB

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

New accounts are customers. An admin can change a user's role to manager. Log out and log in again after a role change.

## Live Links

- Client: add after deployment
- Server: add after deployment