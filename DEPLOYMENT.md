# FlyEasy Deployment & Operations Guide

This guide provides instructions for deploying, configuring, and maintaining the FlyEasy travel-tech platform across development, staging, and production environments.

---

## 1. System Requirements

* **Node.js**: v18.x or higher
* **npm**: v9.x or higher
* **MongoDB**: v6.x or higher
* **Docker & Docker Compose** (Optional, for containerized deployments)

---

## 2. Environment Variables Checklist

Create a `.env` file in the `Backend` directory containing the following configurations.

```ini
# Server Configuration
PORT=5000
NODE_ENV=production
CLIENT_URL=https://yourdomain.com

# Database Connection
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/flyeasy

# JWT Configuration
JWT_SECRET=your_complex_random_jwt_secret_key_string
JWT_EXPIRE=7d

# Google OAuth Integration
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com

# Razorpay Payment Gateway (Optional, falls back to mocks if empty)
RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx
RAZORPAY_WEBHOOK_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx

# Supplier Mode Flags (Options: database | external)
FLIGHT_SUPPLIER_MODE=database
HOTEL_SUPPLIER_MODE=database
CAB_SUPPLIER_MODE=database

# Log Levels (Options: debug | info | warn | error)
LOG_LEVEL=info
```

---

## 3. Standard Local Deployment

Follow these sequential commands to spin up the production stack locally:

### 3.1. Build & Run Backend
```bash
cd Backend
npm ci
npm run seed     # Seeds initial airports, flights, hotels, and cabs
npm run start    # Starts the server in production mode
```

### 3.2. Build & Serve Frontend
```bash
cd Frontend
npm ci
npm run build    # Generates production asset bundles in /dist
```
Serve `/dist` via your preferred web server (e.g. Nginx, PM2, or static hosting providers like Vercel/Netlify).

---

## 4. Docker Container Orchestration

To deploy the entire stack including database automatically via containerized services:

```bash
# Build images and spin up stack in detached mode
docker-compose up -d --build
```
This launches three interlinked containers:
* **flyeasy-db**: Local isolated MongoDB container.
* **flyeasy-api**: Node.js backend container listening on port `5000`.
* **flyeasy-web**: Nginx container serving built static assets on port `80`.

---

## 5. Security & Operations Hardening

### 5.1. Observability and Logs
FlyEasy utilizes **Winston** for production logs.
* **Console logs**: Enabled dynamically when `NODE_ENV !== 'production'`.
* **JSON logs**: Automatically written in JSON structure to `Backend/logs/combined.log` and `Backend/logs/error.log` for standard production system ingestors (like Datadog, Splunk, or ELK Stack).

### 5.2. SSL & Reverse Proxy Setup
For production web traffic, configure Nginx as a reverse proxy with Let's Encrypt SSL certificates. Example configuration blocks:
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    location / {
        root /usr/share/nginx/html;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://localhost:5000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---
