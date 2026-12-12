# 🚜 AgriRent — Agricultural Equipment Rental Marketplace & AI Farming Advisor

**AgriRent** is a full-stack web application designed to connect farmers and equipment owners for seamless agricultural machinery rentals, paired with an integrated **AI Farming Advisor** for instant crop, soil, and equipment guidance.

🌐 **Live Demo:** [https://agrirent-marketplace-1.onrender.com](https://agrirent-marketplace-1.onrender.com)  
⚙️ **Backend API:** [https://agrirent-marketplace.onrender.com](https://agrirent-marketplace.onrender.com)  
📦 **Repository:** [https://github.com/akarshibhadauria/agrirent-marketplace](https://github.com/akarshibhadauria/agrirent-marketplace)

---

## ✨ Key Features

- **Equipment Marketplace (Full CRUD):** Browse, list, update, and manage agricultural machinery (Tractors, Combine Harvesters, Rotavators, Seed Drills, Sprayers, Trolleys, and Threshers) with transparent daily/hourly pricing and location details.
- **AI Farming Advisor (`/ai-advisor`):** Powered by the Google Gemini API to answer real-time farmer queries on crop management, machinery selection, and seasonal practices.
- **User Authentication & Role Flows:** Secure account registration and login so equipment owners and renters can manage listings and bookings.
- **Responsive Modern UI:** Built with Next.js and Tailwind CSS for smooth navigation across desktop and mobile devices.
- **Cloud-Hosted Full-Stack Architecture:** Decoupled frontend and REST API backend connected to MongoDB Atlas for persistent data storage.

---

## 🛠️ Tech Stack

- **Frontend:** Next.js, React, Tailwind CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas
- **AI Integration:** Google Gemini API
- **Deployment:** Render (Frontend & Backend Web Services)

---

## 🚀 Getting Started (Local Setup)

### 1. Clone the Repository
```bash
git clone [https://github.com/akarshibhadauria/agrirent-marketplace.git](https://github.com/akarshibhadauria/agrirent-marketplace.git)
cd agrirent-marketplace
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file inside the `backend` folder:
```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret
```
Start the backend server:
```bash
npm start
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```
Create a `.env.local` file inside the `frontend` folder:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
GEMINI_API_KEY=your_google_gemini_api_key
```
Start the frontend development server:
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## 📸 Core Modules

- **Home & Equipment Catalog:** Filterable machinery listings with specs, rental rates, availability status, and images.
- **List Equipment:** Dedicated form for owners to publish new machinery to the marketplace.
- **AI Advisor:** Interactive conversational assistant for instant agricultural recommendations.

---

## 👩‍💻 Author

**Akarshi Bhadauria**  
- GitHub: [@akarshibhadauria](https://github.com/akarshibhadauria)
