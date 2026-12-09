# 🚜 AgriRent Marketplace — Smart IoT & Escrow Rural Rental Platform

A high-trust full-stack agricultural equipment rental marketplace built with **Next.js**, **Node.js/Express**, and **MongoDB**. AgriRent addresses real-world trust barriers between farmers and machinery owners by combining a **Smart Escrow Payment Workflow**, **Simulated IoT Equipment Activation**, **AI Machinery Guidance**, and a **Farmer Feedback & Rating System**.

---

## 💡 The Problem & Our Unique Solution (X-Factor)

### Core Challenges in Rural Equipment Rentals
1. **Owners fear equipment misuse or unauthorized operation:** Machinery owners hesitate to hand over expensive tractors and harvesters without controlled activation.
2. **Farmers fear upfront payment fraud:** Renters worry about paying in advance without assurance that the equipment will be delivered and operational.

### How AgriRent Solves It
- **Smart Escrow Workflow:** When a farmer books equipment, funds move into an escrow-managed lifecycle (`HELD_IN_ESCROW` → `RELEASED` or `REFUNDED`), ensuring owners only receive payout after verified fulfillment.
- **Simulated IoT Activation System:** Owners generate a dynamic **IoT Activation Token** for confirmed bookings, allowing verified activation tracking before usage begins.
- **Farmer Feedback & Trust Ratings:** Renters submit verified star ratings (1–5) and reviews persisted in MongoDB, automatically updating `averageRating` and `numReviews` across listings.
- **AI Machinery Advisor (`/ai-advisor`):** Helps farmers choose the right agricultural machinery based on crop and field requirements.

---

## 🛠️ Tech Stack & Architecture

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide Icons
- **Backend:** Node.js, Express.js, REST APIs, JWT Authentication
- **Database:** MongoDB & Mongoose ODM

```text
[ Next.js + TypeScript Frontend (frontend-next) ]
                      │
                 HTTP / REST API
                      ▼
       [ Node.js + Express.js Backend ]
                      │
                  Mongoose ODM
                      ▼
            [ MongoDB / Atlas DB ]
```

---

## 📂 Project Structure

```text
agrirent-marketplace/
├── backend/                  # Node.js + Express REST API
│   ├── config/               # MongoDB connection setup
│   ├── controllers/          # Business logic (Auth, Equipment, Bookings, Escrow/IoT)
│   ├── middleware/           # JWT auth & error handling middleware
│   ├── models/               # Mongoose schemas (User, Equipment with Reviews, Booking)
│   ├── routes/               # API routes (/api/auth, /api/equipment, /api/bookings, /api/ai)
│   └── server.js             # Express entry point
│
├── frontend-next/            # Next.js App Router Client
│   ├── app/                  # Pages (Marketplace Home, Equipment Detail, Dashboard, AI Advisor)
│   ├── components/           # Reusable UI (Navbar, EquipmentCard, Category Filters)
│   ├── lib/                  # Axios API client configuration
│   └── types/                # TypeScript interfaces
│
└── README.md
```

---

## 🚀 Key Features Built

- **Role-Aware Marketplace & Dashboard:** Farmers can browse, filter, book, and review machinery; owners can list, manage, and delete equipment while handling incoming booking requests.
- **10+ Agricultural Categories with Smart Image Fallbacks:** Supports `Tractor`, `Harvester`, `Tiller`, `Tillage`, `Seeder`, `Sprayer`, `Thresher`, `Trolley`, `Irrigation`, and `Other` with automatic category fallback imagery.
- **Smart Escrow State Machine:** Tracks booking payment lifecycle (`Pay to Escrow`, `Release Escrow`, `Refund Escrow`) with transparent status badges.
- **IoT Token Generation & Machine Activation:** Enables owners/renters to generate activation keys and trigger machine activation states from the dashboard.
- **Persistent Farmer Reviews & Star Ratings:** End-to-end review submission and aggregation (`averageRating`, `numReviews`) displayed on both marketplace cards and equipment detail pages.

---

## 💻 Getting Started Locally

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB Atlas account or local MongoDB server

### 1. Clone the Repository
```bash
git clone https://github.com/akarshibhadauria/agrirent-marketplace.git
cd agrirent-marketplace
```

### 2. Configure & Run Backend
```bash
cd backend
npm install
```
Create a `.env` file inside `backend/`:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secure_jwt_secret
```
Start the backend server:
```bash
npm run dev
```

### 3. Configure & Run Frontend
```bash
cd ../frontend-next
npm install
```
Create a `.env.local` file inside `frontend-next/` (optional for local dev):
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```
Start the Next.js development server:
```bash
npm run dev
```

---

## 🔮 Future Production Enhancements
- Real escrow payment gateway integration (Razorpay Route / Stripe Connect)
- Physical GPS/IoT relay hardware integration via MQTT/webhooks
- Direct cloud image uploads via Cloudinary / AWS S3
```
