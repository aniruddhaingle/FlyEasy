# ✈️ FlyEasy — Modern Travel-Tech & Booking Platform

FlyEasy is a premium, full-stack travel-tech application offering seamless booking experiences for flights, hotels, and cabs. It features a custom **offline NLP chatbot** for booking assistance (rule-based intent parser — no external LLM), along with real, interactive workflows for visa processing, customized holiday packages, and detailed corporate information.

---

## 🚀 Live Demo & Production URLs

- **Frontend (Vercel):** https://fly-easy-nu.vercel.app/
- **Backend API (Render):** https://flyeasy-jtjg.onrender.com

---

## 🌟 Key Features

### 1. 🤖 Offline NLP Chatbot Engine (Rule-Based Intent Parser)
- **Instant Processing:** Built with a server-side tokenizing parser — no external LLM API keys required.
- **Smart Extraction:** Automatically extracts intent, target cities, and maximum budget thresholds (e.g. *"Show hotels in Goa under 5000"*).
- **Live Listings:** Queries live MongoDB models to fetch real-time flights, hotels, or cabs.
- **Interactive Suggestions:** Chat bubbles contain clickable action cards allowing users to pre-fill booking checkouts instantly.

### 2. 🛂 Visa Assistance Portal
- Renders visa requirement cards for key travel hubs (UK, USA, Schengen, Singapore, UAE) including processing times, costs, and checklist details.
- Features an autocomplete country search bar.
- Built-in multi-step application wizard (Personal Info ➡️ Document Scan Upload ➡️ Fee Payment simulation ➡️ Digital Visa application receipt card).

### 3. 🏖️ Tailored Holiday Packages
- Theme filter buttons (Beach, Honeymoon, Cultural, Adventure).
- Renders step-by-step interactive daily itinerary timelines.
- Fully connected checkout panel calculating pricing based on guest counts and generating custom bookings.

### 4. 💼 Corporate Profile (About Us)
- High-impact dark theme statistics banner showing company growth and reach.
- Direct corporate leadership cards showcasing executive profiles.

### 5. ✈️ Complete Core Travel Booking Flow
- **Flights / Hotels / Cabs:** Full-fledged search fields, autocomplete suggestions, list filtering, and direct checkout simulators.
- **Ticket PDF Generation:** Custom client-side PDF generation producing professional, printable boarding passes and hotel invoices.

---

## 🛠️ Technology Stack

### **Frontend**
- **Core:** React 18, Vite, TypeScript
- **Styling:** TailwindCSS, Vanilla CSS
- **Icons:** Lucide React
- **State & Fetching:** Axios, React Router

### **Backend**
- **Runtime:** Node.js, Express
- **Database:** MongoDB & Mongoose
- **Logger:** Winston (production-ready structured JSON logging)
- **Security:** Helmet, Express-Rate-Limit, CORS

---

## 💾 Local Development Setup

### **1. Backend Setup**

1. Navigate to the backend folder:
   ```
   cd Backend
   ```
2. Install dependencies:
   ```
   npm install
   ```
3. Create a `.env` file inside the `Backend` folder using `.env.example` as a template:
   ```
   PORT=5000
   NODE_ENV=development
   CLIENT_URL=http://localhost:3000
   MONGO_URI=<your-mongodb-connection-string>
   JWT_SECRET=<your-jwt-secret>
   JWT_EXPIRE=7d
   RAZORPAY_KEY_ID=<your-razorpay-key-id>
   RAZORPAY_KEY_SECRET=<your-razorpay-key-secret>
   RAZORPAY_WEBHOOK_SECRET=<your-webhook-secret>
   FLIGHT_SUPPLIER_MODE=database
   HOTEL_SUPPLIER_MODE=database
   CAB_SUPPLIER_MODE=database
   ```
4. Seed your local database with flights, hotels, and cabs:
   ```
   npm run seed
   ```
5. Start the development server:
   ```
   npm run dev
   ```

### **2. Frontend Setup**

1. Navigate to the frontend folder:
   ```
   cd ../Frontend
   ```
2. Install dependencies:
   ```
   npm install
   ```
3. Create a `.env` file inside the `Frontend` folder:
   ```
   VITE_API_URL=http://localhost:5000/api
   VITE_GOOGLE_CLIENT_ID=<your-google-client-id>
   VITE_GOOGLE_MAPS_API_KEY=<your-google-maps-api-key>
   ```
4. Start the development server:
   ```
   npm run dev
   ```

---

## 🔒 Production Environment Variables

Production secrets are configured directly in Render (backend) and Vercel (frontend) environment variable settings — not committed to this repository. See `Backend/.env.example` and `Frontend/.env.example` for the required variable names.

---

## 🔑 Administrative Access

Admin access is available for reviewers on request. Demo credentials are not published in this README — contact the maintainer for a temporary login, or use the seed script to create your own local admin user.
