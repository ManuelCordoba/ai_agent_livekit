# Database Seeding Guide

This guide explains how to populate your database with test data for the Supermarket Business Intelligence Agent.

## Quick Start

### Step 1: Create Tables (if not done yet)
```bash
# Option A: Using Supabase Dashboard
# Copy and execute migrations/001_create_products_table.sql
# Copy and execute migrations/002_create_sales_table.sql

# Option B: Using Node.js script
pnpm run migrate
```

### Step 2: Seed the Database

#### Option 1: Using Node.js Script (Recommended)
```bash
pnpm run seed
```

This will:
- Insert 20 sample products
- Insert ~60 sales records
- Display a summary of inserted data

#### Option 2: Using SQL File
1. Go to Supabase Dashboard → SQL Editor
2. Copy the contents of `migrations/003_seed_data.sql`
3. Execute the query

#### Option 3: Manual SQL in Dashboard
```sql
-- Insert sample products
INSERT INTO products (name, category, current_inventory, avg_monthly_sales, total_sales_30d, sales_trend)
VALUES
  ('Laptop Dell XPS 13', 'Electronics', 150, 10, 8, 'decreasing'),
  ('Monitor LG 27"', 'Electronics', 120, 8, 5, 'decreasing'),
  ('USB-C Cable 2m', 'Accessories', 500, 100, 75, 'stable');

-- Insert sample sales
INSERT INTO sales (product_id, quantity_sold, sale_date, revenue)
SELECT id, 5, NOW() - INTERVAL '1 day', 2598.00 FROM products WHERE name = 'Laptop Dell XPS 13';
```

## Sample Data Overview

### Products Included (20 total)

#### Overstock Products (High Inventory)
- Laptop Dell XPS 13: 150 units (avg sales: 10/month)
- Monitor LG 27": 120 units (avg sales: 8/month)
- USB-C Cable 2m: 500 units (avg sales: 100/month)
- HDMI Cable 5m: 450 units (avg sales: 80/month)

#### Underperforming Products (Low Sales)
- Mechanical Keyboard RGB: 45 units, 8 sales/month
- Wireless Mouse Pro: 60 units, 12 sales/month
- Monitor Stand Adjustable: 30 units, 5 sales/month
- Desk Lamp LED: 40 units, 6 sales/month

#### Healthy Products (Good Performance)
- Webcam HD 1080p: 50 units, 24 sales/month (increasing)
- Microphone USB: 35 units, 22 sales/month (increasing)
- Headphones Wireless: 55 units, 32 sales/month (increasing)
- Keyboard Wireless: 40 units, 28 sales/month (increasing)

#### Mixed Performance
- External SSD 1TB: 25 units, 10 sales/month
- USB Hub 7-Port: 70 units, 33 sales/month
- Laptop Stand: 55 units, 26 sales/month
- Cable Organizer: 120 units, 58 sales/month

### Sales Data
- ~60 sales records across 30 days
- Realistic pricing ($10-$2600 per item)
- Varied quantities (1-10 units per sale)
- Distributed across the last 30 days

## Testing the Agent

After seeding, test the agent with these queries:

### Test 1: Find Overstock Products
```
"Show me products with excess inventory"
```
Expected: Laptop, Monitor, USB cables, etc.

### Test 2: Find Underperforming Products
```
"Which products are selling poorly?"
```
Expected: Mechanical Keyboard, Mouse, Monitor Stand, etc.

### Test 3: Get Solutions
```
"What should I do about the overstock products?"
```
Expected: Promotional campaigns, bundling strategies, etc.

### Test 4: Specific Date Range
```
"Show me underperforming products from the last 7 days"
```
Expected: Products with low sales in that period

## Resetting the Database

### Option 1: Delete All Data (Keep Tables)
```sql
DELETE FROM sales;
DELETE FROM products;
```

### Option 2: Drop and Recreate Tables
```sql
DROP TABLE IF EXISTS sales CASCADE;
DROP TABLE IF EXISTS products CASCADE;
```

Then run migrations again:
```bash
pnpm run migrate
pnpm run seed
```

## Customizing Seed Data

To modify the seed data, edit `src/seed-database.ts`:

```typescript
const products: Omit<Product, 'id'>[] = [
  {
    name: 'Your Product Name',
    category: 'Your Category',
    current_inventory: 100,
    avg_monthly_sales: 20,
    total_sales_30d: 18,
    sales_trend: 'stable'
  },
  // Add more products...
];
```

Then run:
```bash
pnpm run seed
```

## Troubleshooting

### Error: "Table does not exist"
- Run migrations first: `pnpm run migrate`

### Error: "Permission denied"
- Check your Supabase API key in `.env.local`
- Ensure the key has write permissions

### Error: "Duplicate key value"
- The seed data already exists
- Delete existing data first (see "Resetting the Database")

### No data appears
- Check that the seed script completed successfully
- Verify in Supabase Dashboard → Table Editor

## Next Steps

1. ✓ Create tables (migrations)
2. ✓ Seed data (this guide)
3. Start the agent: `pnpm run dev`
4. Test with voice queries
5. Modify seed data as needed for your use case

## Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [PostgreSQL INSERT Documentation](https://www.postgresql.org/docs/current/sql-insert.html)
- [Agent Testing Guide](./SUPERMARKET_BI_AGENT.md)
