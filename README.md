# FarmDirect — Direct from Farm to Home
### Smart India Hackathon Problem Statement: SIH26033
> **Problem Statement:** Multiple intermediaries reduce farmers' earnings and increase consumer prices.

---

## 🌾 Project Overview

**FarmDirect** is a digital agricultural marketplace that eliminates predatory intermediaries from the Indian agricultural supply chain. In the traditional system, farmers often receive only **30% to 38%** of the final consumer value due to multi-layer middleman markups (village brokers, APMC commission agents, wholesalers, sub-wholesalers, and urban retailers), while consumers pay inflated prices for produce that suffers 25-30% transit degradation.

FarmDirect enables **verified smallholder farmers and agricultural cooperatives** to sell directly to households, apartment societies, restaurants, hostels, and kirana stores. The platform boosts farmer earnings by **40%–70%**, cuts consumer prices by **20%–35%**, and provides complete price transparency anchored against regional APMC Mandi benchmarks.

---

## 🚀 Key Innovation Highlights (SIH Showcase Ready)

1. **Direct Farm-to-Consumer & Bulk Marketplace**
   - Connects verified rural producers directly with retail consumers and commercial wholesale buyers.
   - Farm origin transparency with GPS coordinates, village details, and trust scores.

2. **Price Transparency & APMC Disparity Index**
   - Displays Farmer Direct Price side-by-side with benchmark APMC Mandi Modal rates and Supermarket Retail MRP.
   - Shows where every rupee goes in the traditional system vs. the FarmDirect direct route.
   - Includes mandatory disclaimer labeling reference estimates.

3. **Farmer Earnings & Profit Uplift Calculator**
   - Interactive financial simulator for farmers: enter crop, harvest volume (kg), current APMC mandi rate, and direct selling rate.
   - Computes traditional mandi agent deductions (arthiya commission, hamali, weight shrinkage) vs. FarmDirect net take-home, showing total extra profit in ₹ and %.

4. **Smart Price Recommendation Engine**
   - Recommends an optimal selling price based on APMC mandi baseline, crop variety, season, quality grade, and organic certification premium.
   - Advises on safe floor prices to avoid underselling and maximum ceilings to remain competitive.

5. **Bulk Wholesale Buying**
   - Enables restaurants, hostels, caterers, and local shops to purchase at wholesale tier pricing with automated Minimum Order Quantity (MOQ) discounts.

6. **Community Group Buying Pools (Locality Pincode Pooling)**
   - Consumers in the same housing society or neighborhood combine demand for crops (e.g. 150 kg of onions or wheat), unlocking **15% wholesale discount** and **100% free collective delivery**.

7. **Visual Order Lifecycle Tracking**
   - 5-stage live progression:
     $$\text{Order Placed} \longrightarrow \text{Confirmed by Farmer} \longrightarrow \text{Packed at Farm} \longrightarrow \text{In Transit / Farm Pickup} \longrightarrow \text{Delivered}$$
   - Includes farm dispatch notes, logistics contact, and direct farmer communication.

8. **Bilingual Regional Language Support (English & हिन्दी)**
   - Instant UI language switcher with farmer-friendly Hindi terminology (*खेत से सीधे, मंडी भाव, किसान डैशबोर्ड, मुनाफा कैलकुलेटर*).

9. **Low-Bandwidth "Lite" Mode**
   - One-click toggle optimizing layout, typography, and compressed data tables for farmers and consumers on affordable smartphones with 2G/3G rural networks.

10. **Interactive GIS Farm Origin Map**
    - OpenStreetMap Leaflet integration pinning certified farms across Maharashtra, Punjab, Uttarakhand, and Karnataka.

---

## 🛠️ Technology Stack

| Component | Technology | Description |
|---|---|---|
| **Frontend** | React 18 with Vite | Modern single-page application |
| **Styling** | Tailwind CSS | Forest green, leaf green, warm cream agricultural palette |
| **Icons** | Lucide React | Modern vector iconography |
| **Charts** | Recharts | Interactive price disparity and sales trend visualizations |
| **Cartography** | Leaflet & React-Leaflet | Geographic farm origin mapping |
| **Backend** | Node.js & Express | RESTful API with route controllers and middleware |
| **Database** | MySQL 8.0 / SQLite Dual Engine | Primary MySQL 8.0 schema with zero-config SQLite auto-fallback |
| **Auth & Security** | JWT & Bcrypt.js | Role-based access control (`farmer`, `consumer`, `admin`) |
| **Payments** | Sandbox Gateway | Simulated UPI, Card, Net Banking, and COD flow |

---

## 👥 Three Specialized User Dashboards

### 👨‍🌾 1. Farmer Command Center (`/farmer/dashboard`)
- Profile overview with village, district, state, farm size (acres), and organic certification number.
- Financial KPIs: Total sales, net earnings, active listings, pending orders, and Kisan Trust Score.
- Interactive Recharts monthly revenue chart.
- **Listing Management:** Add, edit, or delete crops with harvest date, available stock, unit, expected price, retail MRP, and bulk wholesale discounts.
- **Order Fulfillment Queue:** 1-click status progression (`Confirm Harvest` → `Mark Packed` → `Dispatch Crate` → `Confirm Delivered`).
- Customer purchase inquiries and bulk buying requests.

### 🛒 2. Consumer Portal (`/consumer/dashboard`)
- Order history with live visual tracking timelines.
- Ratings & reviews submission for completed farm purchases.
- Disintermediation savings summary (cumulative rupees saved vs. supermarket markups).
- Neighborhood group buying participation status.

### 🏛️ 3. State Agricultural Admin Portal (`/admin/dashboard`)
- Macro platform metrics: Gross Merchandise Value (GMV), active farmers, consumers, and product catalog counts.
- **Farmer Verification Workflow:** Audit land size, village origin, and NPOP/Jaivik organic certificate numbers to approve or reject the Green Shield trust badge.
- Catalog moderation and suspicious price listing monitoring.
- Consumer & farmer dispute and grievance ticketing system.

---

## 🔑 Demo Personas (1-Click Login Available)

For instant evaluation, the platform includes a sticky top banner with **1-click persona switching**:

| Role | Name | Email | Password | Farm / Location |
|---|---|---|---|---|
| **Farmer** | Ramesh Patil | `ramesh.patil@farmdirect.in` | `Farmer@123` | Sahyadri Agro Farms, Lasalgaon, Nashik |
| **Consumer** | Priya Sharma | `priya.sharma@gmail.com` | `Consumer@123` | Bandra West, Mumbai |
| **Admin** | Rajesh Sharma | `admin@farmdirect.gov.in` | `Admin@123` | Agricultural Innovation Cell, Krishi Bhawan |

*Or click any of the persona buttons on the top bar to log in instantly!*

---

## 📦 Project Structure

```
project/
├── backend/
│   ├── data/                 # Auto-generated SQLite storage (when in fallback mode)
│   ├── src/
│   │   ├── config/           # Environment & database configuration
│   │   ├── controllers/      # auth, product, order, farmer, market, admin, groupBuy, review
│   │   ├── db/
│   │   │   ├── database.js   # Dual database engine (MySQL 8.0 + SQLite auto-fallback)
│   │   │   ├── schema.sql    # Standard MySQL 8.0 relational schema DDL
│   │   │   ├── seed.js       # Database seeder with realistic Indian agricultural dataset
│   │   │   └── seed.sql      # Raw SQL seed records
│   │   ├── middleware/       # JWT authMiddleware & roleMiddleware
│   │   ├── routes/           # Express router endpoints
│   │   └── server.js         # Main API server with static client serving
│   ├── .env.example
│   ├── package.json
│   └── test_e2e_flow.js      # Automated 7-step end-to-end integration test
├── frontend/
│   ├── dist/                 # Production-built client bundle
│   ├── src/
│   │   ├── components/       # Navbar, Footer, DemoBanner, ProductCard, FarmerMap
│   │   ├── context/          # AuthContext, CartContext, LanguageContext
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── MarketplacePage.jsx
│   │   │   ├── ProductDetailPage.jsx
│   │   │   ├── CartPage.jsx
│   │   │   ├── CheckoutPage.jsx
│   │   │   ├── OrderTrackingPage.jsx
│   │   │   ├── PriceComparisonPage.jsx
│   │   │   ├── EarningsCalculatorPage.jsx
│   │   │   ├── GroupBuyPage.jsx
│   │   │   ├── AboutHowItWorksPage.jsx
│   │   │   ├── ContactSupportPage.jsx
│   │   │   ├── auth/         # LoginPage, RegisterPage
│   │   │   ├── farmer/       # FarmerDashboardPage
│   │   │   ├── consumer/     # ConsumerDashboardPage
│   │   │   └── admin/        # AdminDashboardPage
│   │   ├── services/         # api.js client, translations.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
└── README.md
```

---

## ⚡ Quick Start & Setup Instructions

### Prerequisites
- **Node.js** (v18 or higher recommended; developed on Node v24)
- **npm** (v9 or higher)
- *(Optional)* **MySQL 8.0 Server** (if not installed or configured, the application automatically uses the embedded zero-configuration SQLite engine so it runs seamlessly out of the box).

---

### Step 1: Install Backend Dependencies
```bash
cd backend
npm install
```

### Step 2: Configure Environment Variables *(Optional)*
The backend includes a `.env` file pre-configured for instant operation. If connecting to a local MySQL instance:
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=farmdirect_sih26033_super_secret_jwt_token_2026_xyz
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=farmdirect
DB_PORT=3306
```

### Step 3: Install Frontend Dependencies & Build
```bash
cd ../frontend
npm install
npm run build
```

### Step 4: Run the Application
You can run the full-stack server from the `backend` directory:
```bash
cd ../backend
node src/server.js
```

Open your browser at:
👉 **`http://localhost:5000`**

*(Alternatively, to run Vite development mode with hot reload: in one terminal run `cd backend; node src/server.js`, and in a second terminal run `cd frontend; npm run dev` to access `http://localhost:5173`)*.

---

## 🧪 Automated End-to-End Workflow Verification

An automated integration script is included to test the complete 7-step lifecycle:
```bash
node backend/test_e2e_flow.js
```

**Workflow Tested:**
1. Farmer logs in using JWT credentials.
2. Farmer lists a new crop listing (*Solapur Bhagwa Pomegranates*).
3. Consumer logs in.
4. Consumer places an order with payment sandbox.
5. Farmer advances the order status (*Confirmed → Packed → Dispatched*).
6. Consumer views the visual 5-step lifecycle timeline.
7. Admin verifies platform GMV and order transactions.

---

## 📜 Database Schema Details (`backend/src/db/schema.sql`)

The database contains 12 core tables:
- **`users`**: Authentication credentials, role (`farmer`, `consumer`, `admin`), language preference.
- **`farmer_profiles`**: Farm name, location (village, district, state, pin), acreage, farming type, organic certificate number, trust score.
- **`products`**: Crop listings, category, available quantity, unit (`kg`, `quintal`, `box`), harvest date, direct price, supermarket MRP, bulk discount parameters.
- **`orders`**: Order number, status lifecycle, fulfillment type (`delivery`, `pickup`, `group_pool`), shipping address, payment status.
- **`order_items`**: Line items linked to orders and products.
- **`payments`**: Sandbox payment references, gateway status, payment mode (`UPI`, `Card`, `COD`).
- **`reviews`**: 1-5 star ratings, feedback comments, farmer trust score recalculation.
- **`addresses`**: User shipping addresses.
- **`price_references`**: APMC Mandi benchmark data across Indian states (Azadpur, Lasalgaon, Khanna, Vashi, Haldwani).
- **`group_pools`**: Community neighborhood pooling records.
- **`complaints`**: Dispute tickets and administrative resolutions.
- **`notifications`**: Automated order update notifications.

---

## 🇮🇳 Smart India Hackathon Presentation Script

1. **The Problem:** Show the *Traditional Supply Chain vs. FarmDirect* comparison on the landing page or `/about`. Explain how multiple intermediaries extract up to 65% of the final retail price.
2. **The Marketplace:** Open `/marketplace` and demonstrate filtering by organic certification, sorting by price, and reviewing the transparent savings badge on each card.
3. **The Product Details:** Open any produce item to highlight the **Price Transparency Audit** comparing APMC Mandi modal price, FarmDirect direct price, and supermarket retail price.
4. **The Farmer Calculator:** Open `/calculator` and show how a smallholder farmer with 2,500 kg of onions increases their take-home profit by +44% using direct selling.
5. **Community Group Buying:** Open `/group-buy` and demonstrate neighborhood society pooling for 15% wholesale discounts.
6. **Live Order Lifecycle:** Complete an order in `/checkout` with UPI sandbox, view confetti, and track the order progression in `/orders/track/:order_number`.
7. **Farmer & Admin Command Centers:** Switch between Farmer (`/farmer/dashboard`) to advance order statuses, and Admin (`/admin/dashboard`) to audit farmer verifications and resolve tickets.
