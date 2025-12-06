-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  current_inventory INTEGER NOT NULL DEFAULT 0,
  avg_monthly_sales INTEGER NOT NULL DEFAULT 0,
  total_sales_30d INTEGER NOT NULL DEFAULT 0,
  sales_trend TEXT NOT NULL DEFAULT 'stable' CHECK (sales_trend IN ('increasing', 'decreasing', 'stable')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_inventory ON products(current_inventory);
CREATE INDEX IF NOT EXISTS idx_products_sales ON products(total_sales_30d);

-- Add comment
COMMENT ON TABLE products IS 'Stores product information including inventory and sales data';
