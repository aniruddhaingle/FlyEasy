# ✈️ FlyEasy — Modern Travel-Tech & Booking Platform

FlyEasy is a premium, full-stack travel-tech application offering seamless booking experiences for flights, hotels, and cabs. It features a custom **offline NLP AI Chatbot** for booking assistance, along with real, interactive workflows for visa processing, customized holiday packages, and detailed corporate information.

---

## 🚀 Live Demo & Production URLs

* **Frontend (Vercel):** [https://fly-easy-nu.vercel.app/](https://fly-easy-nu.vercel.app/)
* **Backend API (Render):** [https://flyeasy-jtjg.onrender.com](https://flyeasy-jtjg.onrender.com)

---

## 🌟 Key Features

### 1. 🤖 Custom Offline NLP AI Chatbot Engine
* **Instant Processing:** Built with a server-side tokenizing parser—no expensive external LLM API keys required.
* **Smart Extraction:** Automatically extracts intent, target cities, and maximum budget thresholds (e.g. *"Show hotels in Goa under 5000"*).
* **Live Listings:** Queries live MongoDB models to fetch real-time flights, hotels, or cabs.
* **Interactive Suggestions:** Chat bubbles contain clickable action cards allowing users to pre-fill booking checkouts instantly.

### 2. 🛂 Visa Assistance Portal
* Renders visa requirement cards for key travel hubs (UK, USA, Schengen, Singapore, UAE) including processing times, costs, and checklist details.
* Features an autocomplete country search bar.
* Built-in multi-step application wizard (Personal Info ➡️ Document Scan Upload ➡️ Fee Payment simulation ➡️ Digital Visa application receipt card).

### 3. 🏖️ Tailored Holiday Packages
* Theme filter buttons (Beach, Honeymoon, Cultural, Adventure).
* Renders step-by-step interactive daily itinerary timelines.
* Fully connected checkout panel calculating pricing based on guest counts and generating custom bookings.

### 4. 💼 Corporate Profile (About Us)
* High-impact dark theme statistics banner showing company growth and reach.
* Direct corporate leadership cards showcasing executive profiles.

### 5. ✈️ Complete Core Travel Booking Flow
* **Flights / Hotels / Cabs:** Full-fledged search fields, autocomplete suggestions, list filtering, and direct checkout simulators.
* **Ticket PDF Generation:** Custom client-side PDF generation producing professional, printable boarding passes and hotel invoices.

---

## 🛠️ Technology Stack

### **Frontend**
* **Core:** React 18, Vite, TypeScript
* **Styling:** TailwindCSS, Vanilla CSS
* **Icons:** Lucide React
* **State & Fetching:** Axios, React Router

### **Backend**
* **Runtime:** Node.js, Express
* **Database:** MongoDB & Mongoose
* **Logger:** Winston (production-ready structured JSON logging)
* **Security:** Helmet, Express-Rate-Limit, CORS

---

## 💾 Local Development Setup

To run both services locally on your machine, follow these instructions:

### **1. Backend Setup**
1. Navigate to the backend folder:
   ```bash
   cd Backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file inside the `Backend` folder:
   ```ini
   PORT=5000
   NODE_ENV=development
   CLIENT_URL=http://localhost:3000
   MONGO_URI=mongodb+srv://Aniruddhaingle:flyeasy@flyeasy.42knu5u.mongodb.net/?appName=flyeasy
   JWT_SECRET=flyeasy_super_secret_key_2026_change_in_production
   JWT_EXPIRE=7d
   RAZORPAY_KEY_ID=rzp_test_SbkDco1Qp4l1JH
   RAZORPAY_KEY_SECRET=V7E07egQK7IlFLdWQ20ssZYx
   RAZORPAY_WEBHOOK_SECRET=flyeasy_webhook_secret_key_2026
   FLIGHT_SUPPLIER_MODE=database
   HOTEL_SUPPLIER_MODE=database
   CAB_SUPPLIER_MODE=database
   ```
4. Seed your local database with flights, hotels, and cabs:
   ```bash
   npm run seed
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```

---

### **2. Frontend Setup**
1. Navigate to the frontend folder:
   ```bash
   cd ../Frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file inside the `Frontend` folder:
   ```ini
   VITE_API_URL=http://localhost:5000/api
   VITE_GOOGLE_CLIENT_ID=609883873932-9ou4o3tpku16k5gl3gkbc9beafsj7o93.apps.googleusercontent.com
   VITE_GOOGLE_MAPS_API_KEY=AIzaSyBuhVBVDehvUqV9Hk7pNfkAaXO7YkUobvA
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

---

## 🔒 Production Environment Variables

### **Backend (Render)**
| Variable | Value / Purpose |
| :--- | :--- |
| `NODE_ENV` | `production` |
| `MONGO_URI` | *Your MongoDB Atlas Connection String* |
| `JWT_SECRET` | *Auth security key* |
| `CLIENT_URL` | `https://fly-easy-nu.vercel.app` (Your frontend origin) |
| `ALLOWED_ORIGINS` | `https://fly-easy-nu.vercel.app` (CORS allowlist) |
| `RAZORPAY_KEY_ID` | `rzp_test_SbkDco1Qp4l1JH` |
| `RAZORPAY_KEY_SECRET` | `V7E07egQK7IlFLdWQ20ssZYx` |
| `RAZORPAY_WEBHOOK_SECRET` | `flyeasy_webhook_secret_key_2026` |

### **Frontend (Vercel)**
| Variable | Value / Purpose |
| :--- | :--- |
| `VITE_API_URL` | `https://flyeasy-jtjg.onrender.com/api` (Backend endpoints) |
| `VITE_GOOGLE_CLIENT_ID` | `609883873932-9ou4o3tpku16k5gl3gkbc9beafsj7o93.apps.googleusercontent.com` |
| `VITE_GOOGLE_MAPS_API_KEY` | `AIzaSyBuhVBVDehvUqV9Hk7pNfkAaXO7YkUobvA` |

---

## 🔑 Administrative Access

To test administrative rights (viewing real-time global booking registries, manual transaction processing, and auditing live operation logs):

1. Click **"Login / Signup"** on the home page.
2. Enter the administrator credentials:
   * **Email:** `admin@flyeasy.com`
   * **Password:** `admin123`
3. After logging in, navigate directly to **`/admin`** in your browser to enter the premium administrator portal.
