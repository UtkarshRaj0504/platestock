# PlateStock - Complete Menu Guide

## 🏠 1. Dashboard
**Purpose:** Central command center for kitchen operations  
**What it shows:**
- **4 Key Metrics Cards:**
  - Active Ingredients: Total items in inventory + batches being tracked
  - Low Stock Items: Items below minimum threshold (click to view reorders)
  - Expiring in 7 Days: Batches about to expire (click to prevent waste)
  - Total Recorded Waste: Financial loss from spoilage/culling (₹ value)

- **Daily Consumption Trends Chart:** Bar graph showing actual kitchen usage over past 7 days (via FEFO)

- **Expiring Batches Alert Widget:** Real-time list of batches expiring soon with:
  - Batch number and ingredient name
  - Days remaining
  - Cost at risk
  - Quick link to Smart Menu Optimizer to use expiring items

- **Upcoming Scheduled Meals:** Preview of planned meals for the week
  - Date, meal type (breakfast/lunch/dinner), recipe name
  - Expected diner count
  - Status (Planned/Prepared)

- **Recent Inventory Ledger:** Latest stock movements (receipts/deductions)
  - What moved, how much, when
  - Tagged as +receipt or -consumption

**Who uses it:** Everyone - instant overview of kitchen health  
**Quick Actions:** View reorders, prevent waste, check stock, optimize menu

---

## 📦 2. Inventory & FEFO Control
**Purpose:** Master record of all kitchen ingredients with batch-level FEFO tracking  
**Key Features:**

- **Search & Filter:**
  - Search by ingredient name
  - Filter by category (Produce, Dairy, Meat, Pantry, General)

- **Ingredient Table Shows:**
  - Ingredient name
  - Category badge
  - Available Stock (usable quantity)
  - Safety Buffer & Min Stock levels
  - Reference Cost (₹/unit)
  - Health Status (Low Stock ⚠️ vs Healthy ✓)

- **Click any ingredient to open Details page:**
  - All batches for that ingredient
  - Remaining quantity per batch
  - Expiry dates
  - Batch status (Available/Depleted/Expired)
  - Deduct stock (mark as consumed via FEFO)
  - Add new receipt/batch

- **Add New Ingredient Button:**
  - Define ingredient name, category, unit (kg/L/g/pcs)
  - Set minimum and safety stock thresholds
  - Set reference cost for procurement calculations

**FEFO Concept:** First Expiry, First Out - oldest/soonest-expiring batches are consumed before newer ones

**Who uses it:** Kitchen staff (daily), Admin (setup & monitoring)  
**Real-world scenario:** Staff checks if tomatoes are available before cooking lunch

---

## 🔐 3. QR & Barcode Hub
**Purpose:** Instant ingredient identification via scanning  
**How it works:**

- **Barcode/QR Input:**
  - Scan physical barcode/QR label on ingredient boxes
  - OR manually enter code (e.g., ING-1, BATCH-6)
  - Demo codes available for testing

- **Instant Lookup Returns:**
  - If scanning ingredient: Shows ingredient name, category, available stock, cost
  - If scanning batch: Shows batch number, remaining qty, expiry date, status

- **One-Click Navigation:**
  - "Open Ingredient Operations" button to view full batch details
  - "View Batches & Deduct" for consumption recording

**Real-world use:** Delivery person scans boxes to log receipts, kitchen staff scans to verify ingredients before cooking

---

## 📖 4. Recipes
**Purpose:** Digital recipe library with standardized portions and ingredient formulas  
**Key Features:**

- **Recipe Card Shows:**
  - Recipe name (e.g., "Rajma Masala & Steamed Rice")
  - Description/preparation notes
  - Dietary tags (Vegetarian, Vegan, High-Protein, Gluten-Free, etc.)
  - Estimated cost per serving (₹)
  - Complete ingredient list with per-serving requirements (in grams/ml)
  - Number of ingredients

- **Create New Recipe:**
  - Name, description, serving basis (how many diners = 1 unit)
  - Dietary tags (comma-separated)
  - Add ingredients with exact gram weights
  - Example: "Rajma recipe uses 50g rajma + 30g rice per 1 diner"

- **Delete Recipes:**
  - Remove recipes no longer in use
  - Confirmation required

**Purpose:** When scheduling meals, recipes auto-calculate ingredient demand for any number of diners  
**Example:** Recipe says "uses 50g tomatoes per diner" → Schedule for 150 diners = 7500g tomatoes needed

---

## 📅 5. Meal Scheduling & Ingredient Scaling
**Purpose:** Plan institutional meals with automatic ingredient demand calculation  
**Key Features:**

- **Schedule New Meal:**
  - Select recipe from dropdown
  - Pick meal date
  - Choose meal shift (Breakfast/Lunch/Dinner/Evening Snack)
  - Enter expected diner count

- **Scheduled Meals Table Shows:**
  - Scheduled date with day of week
  - Meal shift
  - Recipe name
  - Expected diners/portions
  - Status (Planned/Prepared)

- **Check Stock Button:**
  - Opens requirements breakdown modal
  - Shows each ingredient needed
  - Compares required qty vs usable stock
  - Highlights shortages in red (ingredients you don't have enough of)
  - Shows ingredient status (Ready ✓ or Shortage ⚠️)

- **Serve (FEFO) Button:**
  - Marks meal as served/prepared
  - Automatically deducts stock from inventory
  - Uses FEFO rules (oldest batches first)
  - Updates consumption trends

**Real-world flow:** Admin plans 150 diners for lunch using Rajma recipe → System calculates 7.5kg rajma needed → Chef checks if available → Click "Serve" → Stock auto-deducted

---

## 🍽️ 6. Smart Menu & Expiry Risk Optimizer
**Purpose:** AI-powered menu recommendation engine to reduce food waste  
**How it works:**

**Inputs you provide:**
- Target meal date & shift
- Expected diner count
- Budget per serving (₹)
- Dietary filter (All/Vegetarian/Vegan)

**What AI does:**
- Analyzes all recipes
- Scores recipes by:
  - 40% Expiry Utilization (uses near-expiry ingredients)
  - 35% Stock Availability (ingredients in stock)
  - 25% Budget fit (within cost target)
- Ranks recipes 1-N with AI scores (/100)

**Results show:**
- Top recommendation (highest score, highlighted)
- For each recipe: Cost per serving, total cost, inventory status
- Which expiring ingredients it will use (prevents spoilage)
- Any ingredient shortages (requires reorder)
- Recommendation reason (AI explanation)

**Approve & Schedule Button:**
- Directly schedules the chosen recipe as a meal
- Redirects to meal scheduling

**Real-world scenario:** It's Monday, you have tomatoes expiring Wednesday. Optimizer suggests recipes with tomatoes, ranked by score. You pick #1 (prevents ₹500 waste)

---

## 📊 7. Demand Forecasting
**Purpose:** AI prediction model for ingredient consumption  
**Key Features:**

- **Model Performance Cards:**
  - Architecture: Hybrid EMA (Exponential Moving Average) + Recipe Scaling
  - Mean Absolute Error (MAE): ~2.45 kg/batch (accuracy metric)
  - WAPE (Weighted Absolute Percentage Error): ~7.8% (high accuracy)
  - Baseline Lift: +18.4% better than naive average

- **Projected Consumption Timeline Chart:**
  - Line graph showing predicted daily requirements
  - 15-day forecast horizon
  - Helps plan procurement in advance

- **Forecast Ledger Table:**
  - Target date
  - Ingredient name
  - Predicted quantity (kg/liters)
  - Model pipeline used
  - Confidence type

- **Run Forecast Pipeline Button:**
  - Manually re-compute predictions
  - Incorporates latest historical data

**Purpose:** Helps procurement team order ahead of demand  
**Example:** Forecast predicts 50kg dal needed next week → Reorder team places PO 2 days early

---

## 🗑️ 8. Food Waste Tracker & Prevention
**Purpose:** Monitor, prevent, and audit food waste  
**Key Features:**

- **3 KPI Cards:**
  - **Recorded Historical Waste:** Total ₹ value of logged waste (spoilage/culling)
  - **Stock at Expiry Risk:** ₹ value of batches expiring in 7 days (preventable waste exposure)
  - **Main Loss Category:** Most common waste reason (Spoiled/Expired/Damaged/Other)

- **Batch-Level Waste Risk Assessments Table:**
  - Ingredient & batch number
  - Remaining quantity
  - Days to expiry
  - Risk level (High 🔴 / Medium 🟡 / Low 🟢)
  - Financial exposure (₹ at risk)
  - Actionable recommendation (e.g., "Use in today's lunch menu")
  - Link to Smart Menu Optimizer for recipes using this item

- **Historical Waste Log:**
  - Recorded date
  - Batch reference
  - Quantity wasted
  - Reason (Spoiled/Expired/Damaged/Other/Prep Waste)
  - Notes (incident description)

- **Log Kitchen Waste Button:**
  - Select affected batch
  - Enter quantity wasted
  - Choose reason
  - Add incident notes
  - Batch inventory is automatically deducted

**Real-world use:** Staff finds rotten tomatoes → Log as "Spoiled" → System deducts from batch → Finance sees ₹200 waste recorded

---

## 🛒 9. Reorder & Procurement Engine
**Purpose:** Transparent purchase order calculations and procurement  
**Key Features:**

- **3 Summary KPIs:**
  - Items Requiring Reorder (count)
  - Total Estimated Procurement Cost (₹)
  - Average Supplier Lead Time (e.g., 2 days)

- **Recommended Purchase Orders Table:**
  - Ingredient name
  - Current usable stock
  - Safety buffer requirement
  - Planned demand (from scheduled meals)
  - **Suggested Order Qty** = max(0, Planned Demand + Safety Stock − Usable Stock)
  - Estimated cost (₹)
  - Urgency (CRITICAL 🔴 / HIGH 🟡 / NORMAL 🔵)
  - Calculated reason (e.g., "Meal demand + safety buffer exceeded stock")

- **Approve PO Button:**
  - Creates purchase order for all recommended items
  - Shows total cost
  - Generates PO number
  - Records transaction

**Formula explained:**
- If recipe needs 10kg tomatoes next week, minimum is 5kg, current stock is 2kg
- Suggested Order = 10 + 5 − 2 = 13kg tomatoes

---

## 🤖 10. AI Inventory Copilot
**Purpose:** Natural language Q&A about kitchen inventory & operations  
**Key Features:**

- **Grounded Fact Engine:**
  - AI answers based on verified database numbers
  - NOT making up information
  - Has real-time access to: stock levels, FEFO schedules, forecasts, waste logs

- **Ask Questions Like:**
  - "Which items are expiring in the next 7 days?"
  - "What should we reorder based on safety stock?"
  - "How much food waste have we recorded this month?"
  - "Suggest a recipe that uses our near-expiry tomatoes and paneer."

- **Quick Prompt Chips:**
  - Pre-written questions for quick access
  - One-click to ask

- **Chat Interface:**
  - User messages appear on right (blue background)
  - AI responses on left (gray background)
  - Markdown formatting support (bold, lists, etc.)
  - Loading indicator while AI thinks

**Real-world use:** Manager asks "Why do we have so much waste?" → Copilot analyzes logs and explains → "Reason: 40% from spoilage due to over-ordering dairy products"

---

## 📊 Summary Table

| Menu Item | Primary Use | Key Benefit | Who Uses It |
|-----------|------------|------------|-----------|
| Dashboard | Overview | Instant kitchen health snapshot | Everyone |
| Inventory | Stock management | Track all ingredients + batches | Staff, Admin |
| QR Scanner | Receipt/identification | Fast ingredient lookup | Staff |
| Recipes | Recipe library | Standardized portions | Chef, Admin |
| Meal Scheduling | Plan meals | Auto-calculate ingredient demand | Admin, Chef |
| Smart Optimizer | Reduce waste | AI suggests recipes using expiring items | Admin |
| Forecasting | Predict demand | Plan procurement ahead | Procurement |
| Waste Tracker | Monitor losses | Track waste ₹ + prevent future loss | Finance, Admin |
| Reorder | Procurement | Transparent PO calculations | Admin, Procurement |
| Copilot | Ask questions | Natural language Q&A about inventory | Anyone |

---

## 🔄 Typical Daily Workflow

1. **Morning:** Chef opens Dashboard → Sees expiring items → Uses Smart Optimizer to plan lunch menu
2. **Meal Prep:** Chef scans ingredients using QR Scanner to verify stock
3. **During Service:** Kitchen staff deducts consumed ingredients (marks as "served" in meal scheduling)
4. **Evening:** Admin logs any waste that occurred → Reviews waste trends
5. **Weekly:** Procurement team reviews Reorder page → Places PO for next week's meals
6. **Anytime:** Copilot answers ad-hoc questions about inventory status

---

## Admin-Specific Capabilities

Admins can do **everything** staff can do, PLUS:
- Create/edit ingredients and recipes
- Schedule meals
- Approve and place purchase orders
- Log waste records
- View all analytics and trends
- Run forecast pipelines
- Access AI Copilot for strategic questions

**Current limitation:** No user management page yet (all users can do all actions). Future enhancement: Role-based access control to restrict staff.
