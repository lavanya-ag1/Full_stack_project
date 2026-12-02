# Linktree — URL Shortener & Monetization Platform

A full-stack URL shortener with link analytics, QR code generation, click-based monetization, UPI payout redemption, and an admin panel with email notifications.

**Live Website:** [https://linktree-omega-blue.vercel.app/]
---

## Features

- **URL Shortening & Controls**: Create short links with automatic QR codes, optional expiration dates, password protection, and one-time use limits.
- **Authentication**: Email/password signup & login plus Google OAuth 2.0, secured with JWT stored in `httpOnly` cookies and protected frontend routes.
- **Dashboard (`/home`)**: Manage created links, copy short URLs, view QR codes, search links in real time, and track total visits & monetized clicks.
- **Monetization & Revenue (`/revenue`)**: Optional 10-second interstitial monetization (`$0.01` per completed monetized click) with per-link earnings breakdown.
- **Settings (`/settings`)**:
  - **Security & Password**: Change account password (automatically detects Google OAuth accounts).
  - **Redeem Payments**: Request UPI withdrawals against available earnings and view redemption history.
- **Admin Panel (`/admin`)**: Accessible to users with `isAdmin: true` in MongoDB; view all users' payout requests, filter/search, mark payments as `Completed`, and automatically notify users via email (Nodemailer).

---

## Tech Stack

- **Frontend**: React 19, Vite, React Router DOM
- **Backend**: Node.js, Express 5, Mongoose (MongoDB)
- **Auth & Security**: `jsonwebtoken`, `bcryptjs`, `cookie-parser`, `passport-google-oauth20`
- **Utilities**: `qrcode`, `nodemailer`

---

## Project Structure

```text
url-shortener/
├── Backend/
│   ├── config/          # MongoDB connection & Passport Google OAuth strategy
│   ├── controllers/     # Auth, URL, analytics, and admin controllers
│   ├── middleware/      # JWT auth & isAdmin verification middlewares
│   ├── models/          # User, Url, and Analytics Mongoose schemas
│   ├── routes/          # /api/user and /api/url routers
│   ├── utils/           # Nodemailer payout email helper
│   └── index.js         # Express entry point
└── Frontend/
    ├── src/
    │   ├── components/  # Sidebar, Navbar, ProtectedRoute, LinkItem, Modals, Forms
    │   └── pages/       # Home, Revenue, Settings, AdminPanel, Login, Signup, RedirectPage
    └── package.json
```

---

## Setup & Installation

### 1. Clone & Install Dependencies

```bash
# Backend
cd Backend
npm install

# Frontend
cd ../Frontend
npm install
```

### 2. Configure Environment Variables

Create **`Backend/.env`**:

```env
PORT=5000
MONGODB=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
FRONTEND=http://localhost:5173

# Google OAuth 2.0
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/user/google/callback

# Nodemailer (Gmail App Password without spaces)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_char_app_password
```

Create **`Frontend/.env`** *(optional — defaults to `http://localhost:5000`)*:

```env
BACKEND=http://localhost:5000
```

### 3. Run the Application

```bash
# Terminal 1 — Start Backend (runs on http://localhost:5000)
cd Backend
npm start

# Terminal 2 — Start Frontend (runs on http://localhost:5173)
cd Frontend
npm run dev
```

---

## Admin Access

To access `/admin`, set `isAdmin: true` on your user document directly in MongoDB. Once enabled, the **Admin Panel** link appears in the sidebar.

---

## API Overview

| Group | Method & Endpoint | Description |
| :--- | :--- | :--- |
| **Auth** | `POST /api/user/signup` | Register a new user |
| | `POST /api/user/login` | Log in & set `httpOnly` JWT cookie |
| | `POST /api/user/logout` | Clear auth cookie |
| | `GET /api/user/me` | Get current authenticated user |
| | `GET /api/user/google` | Start Google OAuth login |
| **Account** | `POST /api/user/change-password` | Update user password |
| | `POST /api/user/redeem` | Submit a UPI payout request |
| **Admin** | `GET /api/user/admin/redeems` | List all users' redeem requests (`isAdmin`) |
| | `PATCH /api/user/admin/redeems/:userId/:redeemId/complete` | Mark payout completed & send email (`isAdmin`) |
| **URLs** | `POST /api/url/shorten` | Create a shortened URL & QR code |
| | `GET /api/url/my-links` | Fetch logged-in user's links & analytics |
| | `GET /api/url/:shortCode` | Resolve short link & record visit |
| | `POST /api/url/:shortCode/monetized-click` | Record monetized click (`+$0.01`) |
| | `DELETE /api/url/:id` | Delete a short link |
