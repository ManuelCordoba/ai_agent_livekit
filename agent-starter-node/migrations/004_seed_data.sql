-- Seed data for testing the Supermarket Business Intelligence Agent

-- Insert sample products
INSERT INTO products (name, category, current_inventory, avg_monthly_sales, total_sales_30d, sales_trend)
VALUES
  -- Overstock products
  ('Laptop Dell XPS 13', 'Electronics', 150, 10, 8, 'decreasing'),
  ('Monitor LG 27"', 'Electronics', 120, 8, 5, 'decreasing'),
  ('Printer HP LaserJet', 'Office Equipment', 85, 5, 3, 'decreasing'),
  ('USB-C Cable 2m', 'Accessories', 500, 100, 75, 'stable'),
  ('HDMI Cable 5m', 'Accessories', 450, 80, 60, 'stable'),
  
  -- Underperforming products
  ('Mechanical Keyboard RGB', 'Electronics', 45, 20, 8, 'decreasing'),
  ('Wireless Mouse Pro', 'Electronics', 60, 25, 12, 'decreasing'),
  ('Monitor Stand Adjustable', 'Office Equipment', 30, 15, 5, 'decreasing'),
  ('Desk Lamp LED', 'Office Equipment', 40, 18, 6, 'decreasing'),
  ('Phone Stand Metal', 'Accessories', 80, 30, 10, 'decreasing'),
  
  -- Healthy products
  ('Webcam HD 1080p', 'Electronics', 50, 25, 24, 'increasing'),
  ('Microphone USB', 'Electronics', 35, 20, 22, 'increasing'),
  ('Headphones Wireless', 'Electronics', 55, 30, 32, 'increasing'),
  ('Keyboard Wireless', 'Electronics', 40, 25, 28, 'increasing'),
  ('Mouse Pad Large', 'Accessories', 100, 50, 52, 'stable'),
  
  -- Mixed performance
  ('External SSD 1TB', 'Storage', 25, 12, 10, 'stable'),
  ('USB Hub 7-Port', 'Accessories', 70, 35, 33, 'stable'),
  ('Laptop Stand', 'Office Equipment', 55, 28, 26, 'stable'),
  ('Cable Organizer', 'Accessories', 120, 60, 58, 'stable'),
  ('Screen Protector', 'Accessories', 200, 100, 95, 'decreasing');

-- Insert inventory lots for each product
INSERT INTO inventory (product_id, lot_number, quantity_on_hand, quantity_reserved, warehouse_location, expiration_date, received_date, status)
SELECT 
  id,
  'LOT-2024-' || LPAD(ROW_NUMBER() OVER (ORDER BY id)::TEXT, 3, '0'),
  current_inventory,
  FLOOR(current_inventory * 0.1)::INTEGER, -- 10% reserved
  'WAREHOUSE-A-' || CHR((65 + (ROW_NUMBER() OVER (ORDER BY id) % 10))::INTEGER),
  CASE 
    WHEN category = 'Electronics' THEN CURRENT_DATE + INTERVAL '2 years'
    WHEN category = 'Accessories' THEN CURRENT_DATE + INTERVAL '3 years'
    ELSE CURRENT_DATE + INTERVAL '1 year'
  END,
  CURRENT_DATE - INTERVAL '30 days',
  'active'
FROM products;

-- Insert sample sales with inventory tracking
INSERT INTO sales (product_id, inventory_id, quantity_sold, unit_price, sale_date, discount_percentage, payment_method)
SELECT 
  p.id,
  i.id,
  CASE 
    WHEN p.name = 'Laptop Dell XPS 13' THEN 2
    WHEN p.name = 'Monitor LG 27"' THEN 1
    WHEN p.name = 'USB-C Cable 2m' THEN 3
    WHEN p.name = 'HDMI Cable 5m' THEN 2
    WHEN p.name = 'Webcam HD 1080p' THEN 5
    WHEN p.name = 'Microphone USB' THEN 4
    WHEN p.name = 'Headphones Wireless' THEN 6
    WHEN p.name = 'Keyboard Wireless' THEN 5
    WHEN p.name = 'Mouse Pad Large' THEN 8
    ELSE 1
  END,
  CASE 
    WHEN p.name LIKE '%Laptop%' THEN 1299.00
    WHEN p.name LIKE '%Monitor%' THEN 349.99
    WHEN p.name LIKE '%Cable%' THEN 29.99
    WHEN p.name LIKE '%Webcam%' THEN 49.99
    WHEN p.name LIKE '%Microphone%' THEN 49.99
    WHEN p.name LIKE '%Headphones%' THEN 59.99
    WHEN p.name LIKE '%Keyboard%' THEN 49.99
    WHEN p.name LIKE '%Mouse%' THEN 29.99
    ELSE 39.99
  END,
  NOW() - (RANDOM() * INTERVAL '30 days'),
  CASE 
    WHEN RANDOM() < 0.3 THEN FLOOR(RANDOM() * 20)::DECIMAL(5,2)
    ELSE 0
  END,
  CASE 
    WHEN RANDOM() < 0.5 THEN 'credit_card'
    WHEN RANDOM() < 0.8 THEN 'debit_card'
    ELSE 'cash'
  END
FROM products p
JOIN inventory i ON p.id = i.product_id
WHERE p.name IN (
  'Laptop Dell XPS 13', 'Monitor LG 27"', 'USB-C Cable 2m', 'HDMI Cable 5m',
  'Webcam HD 1080p', 'Microphone USB', 'Headphones Wireless', 'Keyboard Wireless',
  'Mouse Pad Large', 'External SSD 1TB', 'USB Hub 7-Port', 'Laptop Stand',
  'Cable Organizer', 'Screen Protector'
);

-- Insert additional sales for variety
INSERT INTO sales (product_id, inventory_id, quantity_sold, unit_price, sale_date, discount_percentage, payment_method)
SELECT 
  p.id,
  i.id,
  FLOOR(RANDOM() * 5 + 1)::INTEGER,
  FLOOR(RANDOM() * 500 + 10)::DECIMAL(10,2),
  NOW() - (RANDOM() * INTERVAL '30 days'),
  CASE 
    WHEN RANDOM() < 0.2 THEN FLOOR(RANDOM() * 15)::DECIMAL(5,2)
    ELSE 0
  END,
  CASE 
    WHEN RANDOM() < 0.4 THEN 'credit_card'
    WHEN RANDOM() < 0.7 THEN 'debit_card'
    ELSE 'cash'
  END
FROM products p
JOIN inventory i ON p.id = i.product_id
LIMIT 30;

-- Verify data was inserted
SELECT 'Products inserted: ' || COUNT(*) FROM products;
SELECT 'Inventory batches inserted: ' || COUNT(*) FROM inventory;
SELECT 'Sales records inserted: ' || COUNT(*) FROM sales;
