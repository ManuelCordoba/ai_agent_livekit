# Database Migrations Guide

This guide explains how to set up the database schema for the Supermarket Business Intelligence Agent with batch/lot inventory control.

## Database Schema Overview

The system uses 4 tables for comprehensive inventory and sales management:

1. **products** - Product master data
2. **inventory** - Batch/lot level inventory tracking
3. **sales** - Sales transactions with batch tracking
4. **inventory_movements** - Audit trail for all inventory changes

## Option 1: Using Supabase Dashboard (Recommended for Beginners)

### Step 1: Access Supabase Dashboard
1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Sign in with your account
3. Select your project

### Step 2: Open SQL Editor
1. Click on "SQL Editor" in the left sidebar
2. Click "New Query"

### Step 3: Create Products Table
Copy and paste the following SQL into the editor:

```sql
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  sku TEXT UNIQUE NOT NULL,
  description TEXT,
  unit_price DECIMAL(10, 2) NOT NULL,
  supplier_id UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_supplier ON products(supplier_id);
```

Click "Run" to execute.

### Step 4: Create Inventory Table (Batch/Lot Control)
Create a new query and paste:

```sql
CREATE TABLE IF NOT EXISTS inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  batch_number TEXT NOT NULL,
  lot_number TEXT,
  quantity_on_hand INTEGER NOT NULL DEFAULT 0,
  quantity_reserved INTEGER NOT NULL DEFAULT 0,
  quantity_available INTEGER GENERATED ALWAYS AS (quantity_on_hand - quantity_reserved) STORED,
  reorder_level INTEGER NOT NULL DEFAULT 10,
  reorder_quantity INTEGER NOT NULL DEFAULT 50,
  warehouse_location TEXT,
  expiration_date DATE,
  received_date DATE NOT NULL,
  last_counted_date TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'discontinued', 'damaged', 'expired')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(product_id, batch_number, lot_number)
);

CREATE INDEX IF NOT EXISTS idx_inventory_product_id ON inventory(product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_batch ON inventory(batch_number);
CREATE INDEX IF NOT EXISTS idx_inventory_status ON inventory(status);
CREATE INDEX IF NOT EXISTS idx_inventory_expiration ON inventory(expiration_date);
CREATE INDEX IF NOT EXISTS idx_inventory_available ON inventory(quantity_available);
```

Click "Run" to execute.

### Step 5: Create Sales Table
Create a new query and paste:

```sql
CREATE TABLE IF NOT EXISTS sales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  inventory_id UUID REFERENCES inventory(id) ON DELETE SET NULL,
  quantity_sold INTEGER NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  total_amount DECIMAL(12, 2) GENERATED ALWAYS AS (quantity_sold * unit_price) STORED,
  sale_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  discount_percentage DECIMAL(5, 2) DEFAULT 0,
  discount_amount DECIMAL(10, 2) GENERATED ALWAYS AS (total_amount * discount_percentage / 100) STORED,
  final_amount DECIMAL(12, 2) GENERATED ALWAYS AS (total_amount - discount_amount) STORED,
  payment_method TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_sales_product_id ON sales(product_id);
CREATE INDEX IF NOT EXISTS idx_sales_inventory_id ON sales(inventory_id);
CREATE INDEX IF NOT EXISTS idx_sales_date ON sales(sale_date);
CREATE INDEX IF NOT EXISTS idx_sales_product_date ON sales(product_id, sale_date);
```

Click "Run" to execute.

### Step 6: Create Inventory Movements Table (Audit Trail)
Create a new query and paste:

```sql
CREATE TABLE IF NOT EXISTS inventory_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inventory_id UUID NOT NULL REFERENCES inventory(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  movement_type TEXT NOT NULL CHECK (movement_type IN ('in', 'out', 'adjustment', 'damage', 'expiration')),
  quantity_change INTEGER NOT NULL,
  reason TEXT NOT NULL,
  reference_id UUID,
  reference_type TEXT,
  created_by TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_movements_inventory_id ON inventory_movements(inventory_id);
CREATE INDEX IF NOT EXISTS idx_movements_product_id ON inventory_movements(product_id);
CREATE INDEX IF NOT EXISTS idx_movements_type ON inventory_movements(movement_type);
CREATE INDEX IF NOT EXISTS idx_movements_date ON inventory_movements(created_at);
```

Click "Run" to execute.

### Step 7: Verify Tables
1. Go to "Table Editor" in the left sidebar
2. You should see all 4 tables: `products`, `inventory`, `sales`, `inventory_movements`

## Option 2: Using Supabase CLI

### Prerequisites
```bash
npm install -g supabase
```

### Step 1: Link Your Project
```bash
supabase link --project-ref your-project-ref
```

### Step 2: Run Migrations
```bash
supabase db push
```

## Option 3: Using Node.js Script

### Step 1: Create a Supabase Function
First, you need to create a Supabase function that can execute SQL. Go to your Supabase dashboard:

1. Click "SQL Editor"
2. Create a new function:

```sql
CREATE OR REPLACE FUNCTION exec_sql(sql TEXT)
RETURNS void AS $$
BEGIN
  EXECUTE sql;
END;
$$ LANGUAGE plpgsql;
```

### Step 2: Run the Migration Script
```bash
pnpm run migrate
```

## Option 4: Manual SQL Execution

### Step 1: Copy Migration Files
The migration files are located in `migrations/`:
- `001_create_products_table.sql`
- `002_create_sales_table.sql`

### Step 2: Execute in Supabase Dashboard
1. Go to SQL Editor
2. Copy the contents of each migration file
3. Execute them in order

## Verify the Setup

After running migrations, verify the tables were created:

```bash
# Using Supabase CLI
supabase db list

# Or check in the Supabase Dashboard:
# 1. Go to Table Editor
# 2. You should see 'products' and 'sales' tables
```

## Insert Sample Data

To test the agent, insert some sample data:

```sql
-- Insert sample products
INSERT INTO products (name, category, sku, description, unit_price)
VALUES
  ('Laptop Dell XPS', 'Electronics', 'DELL-XPS-001', 'High performance laptop', 1200.00),
  ('Wireless Mouse', 'Electronics', 'MOUSE-WIRELESS-001', 'Ergonomic wireless mouse', 25.00),
  ('Mechanical Keyboard', 'Electronics', 'KB-MECH-001', 'RGB mechanical keyboard', 120.00),
  ('4K Monitor', 'Electronics', 'MON-4K-001', '27 inch 4K monitor', 450.00),
  ('USB-C Cable', 'Accessories', 'CABLE-USB-C-001', '2 meter USB-C cable', 15.00);

-- Insert sample inventory batches
INSERT INTO inventory (product_id, batch_number, lot_number, quantity_on_hand, reorder_level, reorder_quantity, warehouse_location, received_date, status)
SELECT id, 'BATCH-001', 'LOT-2025-01', 150, 10, 50, 'SHELF-A1', NOW() - INTERVAL '30 days', 'active' FROM products WHERE sku = 'DELL-XPS-001'
UNION ALL
SELECT id, 'BATCH-002', 'LOT-2025-02', 500, 50, 200, 'SHELF-B2', NOW() - INTERVAL '20 days', 'active' FROM products WHERE sku = 'MOUSE-WIRELESS-001'
UNION ALL
SELECT id, 'BATCH-003', 'LOT-2025-03', 200, 20, 100, 'SHELF-C3', NOW() - INTERVAL '15 days', 'active' FROM products WHERE sku = 'KB-MECH-001'
UNION ALL
SELECT id, 'BATCH-004', 'LOT-2025-04', 80, 5, 30, 'SHELF-D4', NOW() - INTERVAL '10 days', 'active' FROM products WHERE sku = 'MON-4K-001'
UNION ALL
SELECT id, 'BATCH-005', 'LOT-2025-05', 1000, 100, 500, 'SHELF-E5', NOW() - INTERVAL '5 days', 'active' FROM products WHERE sku = 'CABLE-USB-C-001';

-- Insert sample sales
INSERT INTO sales (product_id, inventory_id, quantity_sold, unit_price, sale_date, discount_percentage)
SELECT p.id, i.id, 5, p.unit_price, NOW() - INTERVAL '1 day', 0 
FROM products p 
JOIN inventory i ON p.id = i.product_id 
WHERE p.sku = 'DELL-XPS-001'
UNION ALL
SELECT p.id, i.id, 10, p.unit_price, NOW() - INTERVAL '2 days', 5
FROM products p 
JOIN inventory i ON p.id = i.product_id 
WHERE p.sku = 'MOUSE-WIRELESS-001'
UNION ALL
SELECT p.id, i.id, 8, p.unit_price, NOW() - INTERVAL '3 days', 0
FROM products p 
JOIN inventory i ON p.id = i.product_id 
WHERE p.sku = 'KB-MECH-001';

-- Insert sample inventory movements
INSERT INTO inventory_movements (inventory_id, product_id, movement_type, quantity_change, reason, created_by)
SELECT i.id, p.id, 'in', 50, 'Stock received from supplier', 'admin'
FROM products p 
JOIN inventory i ON p.id = i.product_id 
WHERE p.sku = 'DELL-XPS-001'
UNION ALL
SELECT i.id, p.id, 'out', 5, 'Sold to customer', 'cashier'
FROM products p 
JOIN inventory i ON p.id = i.product_id 
WHERE p.sku = 'DELL-XPS-001'
UNION ALL
SELECT i.id, p.id, 'adjustment', -2, 'Inventory count adjustment', 'manager'
FROM products p 
JOIN inventory i ON p.id = i.product_id 
WHERE p.sku = 'MOUSE-WIRELESS-001';
```

## Troubleshooting

### Error: "Permission denied"
- Make sure your Supabase API key has the correct permissions
- Check that `SUPABASE_KEY` in `.env.local` is correct

### Error: "Table already exists"
- The migrations use `IF NOT EXISTS`, so they're safe to run multiple times
- If you need to reset, you can drop the tables manually in the SQL Editor

### Error: "Function exec_sql does not exist"
- Create the function first (see Option 3, Step 1)
- Or use the Supabase Dashboard to execute SQL directly

## Next Steps

1. Verify tables are created
2. Insert sample data (optional)
3. Update `.env.local` with your Supabase credentials
4. Run the agent: `pnpm run dev`

## Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Supabase CLI Reference](https://supabase.com/docs/reference/cli/introduction)
