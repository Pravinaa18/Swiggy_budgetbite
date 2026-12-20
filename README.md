# BudgetBite — Smart Food Budget & Campus Meal Optimization Platform

**Built for the Swiggy Food for Thought 2.0 Student Case Study Challenge**

BudgetBite is an intelligent food discovery, budget optimization, and transparent cost-calculation web application designed for college students and budget-conscious diners.

---

## 1. Setup & Installation

### Prerequisites
- **Node.js** (v18+ recommended)
- **npm** (v9+ recommended)

### Install Dependencies
```bash
cd budgetbite
npm install
```

### Run Development Server
```bash
npm run dev
```
Open the local URL printed in the terminal (typically `http://localhost:5173`).

### Lint & Production Build
```bash
npm run lint
npm run build
npm run preview
```

---

## 2. Implemented Features

1. **Personalized Dashboard (`/`)**
   - Hero section with food photography overlay, live budget control slider (₹40–₹350), daily spending progress, weekly savings, **Beat Your Budget Challenge** tracker, favourite campus restaurants, recent demo orders, and instant Smart Meal Matches.
2. **Food Discovery & Restaurant Exploration (`/discover`)**
   - Search by dish, restaurant, or cuisine; filter by category, cuisine, veg/non-veg, rating, and max price; sort options; favourite restaurants; detailed dish modal with nutrition and cheaper alternatives.
3. **Smart Meal Finder (`/smart-finder`)**
   - Multi-criteria filtering: budget slider, preferred cuisine, dietary preference, category, maximum delivery time, minimum rating, and meal slot (`breakfast`, `lunch`, `snacks`, `dinner`), plus sorting (`Best Budget Value`, `Lowest Price`, `Highest Rating`, `Fastest Delivery`).
4. **Smart Budget Optimization Engine (`/optimizer`)**
   - Deterministic local combinatorial algorithm computing 1-item, 2-item, and 3-item meal combinations from the live catalog within the user's ₹ budget (**Your Smart Meal Match**), remaining balance, rationale, and **Smart Alternative Recommendations** with one-click cart swaps.
5. **Intelligent Combo Builder (`/combo-builder`)**
   - Interactive combo tray with quantity controls, preset modes (`Best Value`, `Lowest Cost`, `Most Items in Budget`, `Custom`), and automatic add-on suggestions that fit the remaining balance.
6. **True Cost Transparency Calculator & Demo Checkout (`/cart`, `/order-success/:orderId`)**
   - Configurable sample fee rules (delivery fee, free-delivery threshold, platform fee, GST %, student discount), live budget-overage alerts, coupon validation (`CAMPUS20`, `VEGSAVE15`, `HOSTEL40`, `FIRSTBITE10`), saved demo addresses, and LocalStorage demo order creation.
7. **Campus Group Ordering (`/group-order`)**
   - Add/remove members with individual ₹ budgets, assign dishes per member, compute combined group total with split delivery/taxes/discounts, and check both individual and combined budget fit.
8. **Savings & Spending Analytics (`/analytics`)**
   - Interactive Budget vs Actual Spending chart and Category Breakdown chart derived dynamically from persisted demo orders, with `This Week`, `This Month`, and `All Time` filters.
9. **Coupons, Rewards & Budget Challenge (`/rewards`, `/orders`)**
   - Live coupon rule validation, reward points earned on budget-compliant orders, rewards ledger, reorder flow, and Beat Your Budget achievement badges.
10. **BudgetBite Smart Assistant & In-App Notifications**
    - Local rule-based assistant reading the live catalog and budget (e.g. *"What can I eat under ₹100?"*, *"Suggest a combo for ₹150"*, *"Which meals are vegetarian?"*, *"What is my remaining budget?"*) with clickable dish additions and route actions.
11. **Multi-Language Support**
    - Full UI translation dictionaries in **English**, **Tamil (`தமிழ்`)**, and **Hindi (`हिन्दी`)**.
12. **Demo Authentication, Profile & Admin Dashboard (`/auth`, `/profile`, `/admin`)**
    - LocalStorage-based login/registration/guest mode, user dietary & budget preferences, saved demo addresses, and a Demo Admin Dashboard for food/restaurant CRUD and order/savings inspection.

---

## 3. Sample Data & Architecture

```text
src/
  components/   # Reusable UI cards, charts, modals, navbar, assistant drawer
  context/      # AppContext, DataContext, CartContext with LocalStorage sync
  data/         # 24 sample campus dishes, 8 restaurants, coupons, translations
  hooks/        # useLocalStorage, useTranslation
  layouts/      # MainLayout
  pages/        # 14 modular route pages
  services/     # budgetOptimizer, costCalculator, analyticsService, assistantService, authService
  styles/       # tokens.css, global.css, pages.css
  utils/        # INR formatting, date formatting, resilient SVG image fallback
```

- **Sample Catalog**: 24 Indian campus dishes across South Indian, North Indian, Chinese, Snacks, Healthy, Beverages, and Fast Food from 8 demonstration campus kitchens.
- **Seeded Orders**: 5 realistic sample orders are preloaded so analytics and charts are immediately meaningful and update dynamically when new demo orders are placed.

---

## 4. Known Limitations & Demo-Only Functionality

- **No Live Swiggy API or Real Payments**: All restaurant menus, prices, delivery times, and checkout confirmations are simulated locally.
- **Sample Fee Rules**: Delivery fees, platform fees, GST percentages, and student discounts are configurable demonstration rules and do **not** represent official Swiggy fee structures.
- **Rule-Based Engine (No Paid LLM)**: The Budget Optimizer and Smart Assistant run deterministic local JavaScript algorithms without requiring any external API keys or subscriptions.
- **LocalStorage Demo Auth**: User accounts, passwords, and Admin role switching are stored in browser `localStorage` for demonstration only and are not production-secure authentication.
- **Simulated Group Ordering**: Campus Group Ordering operates locally in the browser without real-time multi-device sync.

DEMO LINK:
https://drive.google.com/file/d/1PTpyCOcOZ0LFpQh-FDX8HiockFYAPtuw/view?usp=sharing
