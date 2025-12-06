# Database Schema - Supermarket BI Agent

## Overview

The database uses 3 core tables for comprehensive inventory and sales management with batch/lot control. This allows tracking of inventory by batches, expiration dates, and warehouse locations.

## Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         PRODUCTS                                │
├─────────────────────────────────────────────────────────────────┤
│ id (UUID) [PK]                                                  │
│ name (TEXT)                                                     │
│ category (TEXT)                                                 │
│ current_inventory (INTEGER)                                     │
│ avg_monthly_sales (INTEGER)                                     │
│ total_sales_30d (INTEGER)                                       │
│ sales_trend (TEXT: increasing/decreasing/stable)                │
│ created_at, updated_at (TIMESTAMP)                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                    ┌─────────┴─────────┐
                    │ 1:N               │ 1:N
                    ▼                   ▼
        ┌──────────────────────┐  ┌──────────────────────┐
        │    INVENTORY         │  │      SALES           │
        ├──────────────────────┤  ├──────────────────────┤
        │ id (UUID) [PK]       │  │ id (UUID) [PK]       │
        │ product_id (FK)      │  │ product_id (FK)      │
        │ lot_number (TEXT)    │  │ inventory_id (FK)    │
        │ quantity_on_hand     │  │ quantity_sold (INT)  │
        │ quantity_reserved    │  │ unit_price (DEC)     │
        │ warehouse_location   │  │ total_amount (GEN)   │
        │ expiration_date      │  │ sale_date (TS)       │
        │ received_date        │  │ discount_percentage  │
        │ last_counted_date    │  │ discount_amount (GEN)│
        │ status               │  │ final_amount (GEN)   │
        │ created_at, updated  │  │ payment_method       │
        └──────────────────────┘  │ notes (TEXT)         │
                                   │ created_at (TS)      │
                                   └──────────────────────┘
                    │ N:1
                    └──────────────────┘
```

## Table Details

### 1. PRODUCTS
Master data for all products in the supermarket.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique product identifier |
| name | TEXT | NOT NULL | Product name |
| category | TEXT | NOT NULL | Product category |
| current_inventory | INTEGER | NOT NULL, DEFAULT 0 | Current stock quantity |
| avg_monthly_sales | INTEGER | NOT NULL, DEFAULT 0 | Average monthly sales |
| total_sales_30d | INTEGER | NOT NULL, DEFAULT 0 | Total sales in last 30 days |
| sales_trend | TEXT | NOT NULL, DEFAULT 'stable' | Sales trend (increasing/decreasing/stable) |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update timestamp |

**Indexes:**
- idx_products_category
- idx_products_inventory
- idx_products_sales

---

### 2. INVENTORY
Lot-level inventory tracking with quantity management.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique inventory lot ID |
| product_id | UUID | FK → products | Reference to product |
| lot_number | TEXT | NOT NULL | Lot identifier |
| quantity_on_hand | INTEGER | NOT NULL, DEFAULT 0 | Physical quantity in stock |
| quantity_reserved | INTEGER | NOT NULL, DEFAULT 0 | Quantity reserved for orders |
| warehouse_location | TEXT | | Physical location in warehouse |
| expiration_date | DATE | | Product expiration date |
| received_date | DATE | NOT NULL | Date lot was received |
| last_counted_date | TIMESTAMP | | Last physical count date |
| status | TEXT | CHECK (active/discontinued/damaged/expired) | Lot status |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update timestamp |

**Unique Constraint:** (product_id, lot_number)

**Indexes:**
- idx_inventory_product_id
- idx_inventory_lot
- idx_inventory_status
- idx_inventory_expiration

---

### 3. SALES
Sales transactions with batch tracking and financial details.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique sale ID |
| product_id | UUID | FK → products | Reference to product |
| inventory_id | UUID | FK → inventory | Reference to inventory batch |
| quantity_sold | INTEGER | NOT NULL | Quantity sold |
| unit_price | DECIMAL(10,2) | NOT NULL | Price per unit at sale |
| total_amount | DECIMAL(12,2) | GENERATED | Calculated: quantity * unit_price |
| sale_date | TIMESTAMP | NOT NULL, DEFAULT NOW() | Date of sale |
| discount_percentage | DECIMAL(5,2) | DEFAULT 0 | Discount percentage |
| discount_amount | DECIMAL(10,2) | GENERATED | Calculated discount |
| final_amount | DECIMAL(12,2) | GENERATED | Calculated: total - discount |
| payment_method | TEXT | | Payment method used |
| notes | TEXT | | Additional notes |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |

**Indexes:**
- idx_sales_product_id
- idx_sales_inventory_id
- idx_sales_date
- idx_sales_product_date

---

## Key Features

### 1. Lot Control
- Track inventory by lot number
- Monitor expiration dates
- Manage warehouse locations
- Track received dates

### 2. Quantity Management
- Separate on-hand and reserved quantities
- Status management (active, discontinued, damaged, expired)
- Physical count tracking

### 3. Financial Tracking
- Unit price at time of sale
- Discount tracking
- Automatic calculation of totals
- Final amount after discounts
- Payment method tracking

### 4. Performance Metrics
- Identify overstock products (inventory > 2x avg sales)
- Detect underperforming products (low sales volume)
- Track sales trends over time
- Calculate performance scores

### 5. Traceability
- Link sales to specific inventory batches
- Track which batch was sold
- Monitor batch depletion
- Expiration date management

## Queries for BI Agent

### Find Overstock Products
```sql
SELECT 
  id,
  name,
  category,
  current_inventory,
  avg_monthly_sales,
  ROUND(((current_inventory - (avg_monthly_sales * 2)) / (avg_monthly_sales * 2)) * 100, 2) as overstock_percentage
FROM products
WHERE current_inventory > (avg_monthly_sales * 2)
ORDER BY overstock_percentage DESC;
```

### Find Underperforming Products
```sql
SELECT 
  id,
  name,
  category,
  total_sales_30d,
  avg_monthly_sales,
  sales_trend,
  ROUND((total_sales_30d / NULLIF(avg_monthly_sales, 0)) * 100, 2) as performance_percentage
FROM products
WHERE total_sales_30d < (avg_monthly_sales * 0.5)
ORDER BY total_sales_30d ASC;
```

### Sales Trend Analysis
```sql
SELECT 
  p.id,
  p.name,
  p.category,
  p.sales_trend,
  SUM(s.quantity_sold) as total_quantity,
  SUM(s.revenue) as total_revenue,
  COUNT(s.id) as transaction_count,
  AVG(s.revenue) as avg_transaction_value
FROM products p
LEFT JOIN sales s ON p.id = s.product_id AND s.sale_date > NOW() - INTERVAL '30 days'
GROUP BY p.id, p.name, p.category, p.sales_trend
ORDER BY total_revenue DESC;
```

### Daily Sales Summary
```sql
SELECT 
  DATE(s.sale_date) as sale_date,
  p.category,
  COUNT(DISTINCT p.id) as products_sold,
  SUM(s.quantity_sold) as total_quantity,
  SUM(s.final_amount) as total_revenue
FROM sales s
JOIN products p ON s.product_id = p.id
WHERE s.sale_date > NOW() - INTERVAL '30 days'
GROUP BY DATE(s.sale_date), p.category
ORDER BY sale_date DESC;
```

### Expiring Products
```sql
SELECT 
  p.name,
  i.lot_number,
  (i.quantity_on_hand - i.quantity_reserved) as quantity_available,
  i.expiration_date,
  (i.expiration_date - CURRENT_DATE) as days_until_expiration
FROM inventory i
JOIN products p ON i.product_id = p.id
WHERE i.status = 'active'
  AND i.expiration_date IS NOT NULL
  AND i.expiration_date <= CURRENT_DATE + INTERVAL '30 days'
ORDER BY i.expiration_date ASC;
```

### Low Stock Alert
```sql
SELECT 
  p.name,
  i.lot_number,
  (i.quantity_on_hand - i.quantity_reserved) as quantity_available,
  i.warehouse_location
FROM inventory i
JOIN products p ON i.product_id = p.id
WHERE i.status = 'active'
  AND (i.quantity_on_hand - i.quantity_reserved) <= 10
ORDER BY (i.quantity_on_hand - i.quantity_reserved) ASC;
```

### Lot Sales History
```sql
SELECT 
  p.name,
  i.lot_number,
  COUNT(s.id) as sales_count,
  SUM(s.quantity_sold) as total_sold,
  SUM(s.final_amount) as total_revenue,
  (i.quantity_on_hand - i.quantity_reserved) as remaining_quantity
FROM inventory i
JOIN products p ON i.product_id = p.id
LEFT JOIN sales s ON i.id = s.inventory_id
GROUP BY p.name, i.lot_number, i.quantity_on_hand, i.quantity_reserved
ORDER BY total_revenue DESC;
```
