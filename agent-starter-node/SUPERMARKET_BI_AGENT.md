# Supermarket Business Intelligence Agent

## Overview

This is a voice-enabled AI agent designed to help supermarket owners make data-driven business decisions. The agent analyzes inventory and sales data from Supabase to identify overstock situations, underperforming products, and provides actionable business solutions.

## Features

### 1. Overstock Analysis
- Identifies products with excess inventory (> 2x average monthly sales)
- Provides detailed metrics: current inventory, average sales, overstock percentage
- Customizable threshold multiplier for different business needs

### 2. Underperforming Products Detection
- Analyzes products with low sales performance over specified date ranges
- Calculates sales trends (increasing/decreasing/stable)
- Generates performance scores (0-100)
- Default analysis period: last 30 days

### 3. Business Solutions Generator
- Generates at least 2 distinct recommendations per product
- Provides strategies for both overstock and underperforming products
- Includes implementation steps, timeframes, and risk levels
- Offers practical solutions like promotional campaigns, bundling, pricing optimization

### 4. Voice Interaction
- Spanish language support for speech-to-text
- Natural conversation flow with context preservation
- Responses optimized for text-to-speech conversion
- No complex formatting or symbols in voice output

## Architecture

### Technology Stack
- **Framework**: LiveKit Agents (Node.js/TypeScript)
- **Database**: Supabase (PostgreSQL)
- **LLM**: OpenAI GPT-4.1-mini
- **STT**: AssemblyAI (Spanish language)
- **TTS**: Cartesia Sonic-3
- **VAD**: Silero VAD

### Database Schema

The system uses 3 core tables:

1. **products** - Master product data with sales metrics
2. **inventory** - Lot-level inventory tracking with expiration dates
3. **sales** - Sales transactions with batch tracking

See [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) for detailed schema documentation.

## Project Structure

```
agent-starter-node/
├── src/
│   ├── agent.ts                    # Main agent implementation with tools
│   ├── types.ts                    # TypeScript interfaces
│   ├── supabase-client.ts          # Supabase connection management
│   ├── response-formatter.ts       # Voice output formatting
│   ├── conversation-context.ts     # Context management
│   ├── run-migrations.ts           # Migration runner
│   └── seed-database.ts            # Database seeding script
├── migrations/
│   ├── 001_create_products_table.sql
│   ├── 002_create_inventory_table.sql
│   ├── 003_create_sales_table.sql
│   └── 004_seed_data.sql
├── .env.local                      # Environment configuration
├── DATABASE_SCHEMA.md              # Database documentation
├── MIGRATIONS.md                   # Migration guide
├── SEEDING.md                      # Seeding guide
└── SUPERMARKET_BI_AGENT.md         # This file
```

## Setup Instructions

### Prerequisites
- Node.js 18+ and pnpm
- Supabase account and project
- LiveKit account and credentials
- OpenAI API key

### 1. Install Dependencies

```bash
cd agent-starter-node
pnpm install
```

### 2. Configure Environment

The `.env.local` file is already configured with:
- LiveKit credentials (API key, secret, URL)
- Supabase credentials (URL, publishable key)

### 3. Run Database Migrations

Choose one of these methods (see [MIGRATIONS.md](./MIGRATIONS.md) for details):

**Option A: Using npm script**
```bash
pnpm run migrate
```

**Option B: Using Supabase CLI**
```bash
supabase db push
```

**Option C: Manual execution via Supabase Dashboard**
1. Go to SQL Editor in Supabase Dashboard
2. Execute each migration file in order (001, 002, 003, 004)

### 4. Seed the Database (Optional)

```bash
pnpm run seed
```

This will populate the database with 20 sample products, inventory batches, and sales records for testing.

### 5. Run the Agent

```bash
pnpm run dev
```

## Agent Tools

### 1. getOverstockProducts

**Description**: Identifies products with excess inventory.

**Parameters**:
- `thresholdMultiplier` (optional, default: 2.0): Multiplier for average monthly sales

**Returns**: Array of overstock products with:
- Product ID and name
- Current inventory count
- Average monthly sales
- Overstock percentage
- Category

**Example Usage**:
```
"Show me products with overstock"
"Which products have too much inventory?"
```

### 2. getUnderperformingProducts

**Description**: Identifies products with low sales performance.

**Parameters**:
- `startDate` (optional): Start date for analysis (YYYY-MM-DD)
- `endDate` (optional): End date for analysis (YYYY-MM-DD)
- `salesThreshold` (optional): Minimum sales volume threshold

**Returns**: Array of underperforming products with:
- Product ID and name
- Total sales volume
- Sales trend (increasing/decreasing/stable)
- Performance score (0-100)
- Category
- Analysis period

**Example Usage**:
```
"Which products are selling poorly?"
"Show me underperforming products from last month"
```

### 3. generateSolutions

**Description**: Generates business solutions for identified issues.

**Parameters**:
- `issueType`: "overstock" or "underperforming"
- `productIds`: Array of product IDs
- `context` (optional): Additional context

**Returns**: Array of business solutions with:
- Strategy description
- Expected impact
- Implementation steps
- Estimated timeframe
- Risk level (low/medium/high)

**Example Usage**:
```
"Give me solutions for the overstock products"
"How can I improve sales for these products?"
```

## Conversation Examples

### Example 1: Overstock Analysis
```
User: "Hola, ¿qué productos tengo con exceso de inventario?"
Agent: "Tengo 5 productos con exceso de inventario. 1. Laptop Dell XPS 13: 150 unidades en stock, promedio mensual de ventas 10 unidades. 2. Monitor LG 27 pulgadas: 120 unidades en stock, promedio mensual de ventas 8 unidades..."

User: "Dame soluciones para estos productos"
Agent: "Para Laptop Dell XPS 13: Opción 1: Implementar campaña promocional con descuento para aumentar velocidad de ventas. Impacto esperado: reducir inventario en 30-40% en 2-4 semanas. Opción 2: Crear paquetes de productos con artículos complementarios..."
```

### Example 2: Underperforming Products
```
User: "¿Cuáles productos están vendiendo menos?"
Agent: "Encontré 5 productos con bajo rendimiento. 1. Teclado Mecánico RGB: 8 unidades vendidas, puntuación de rendimiento 60. 2. Mouse Inalámbrico Pro: 12 unidades vendidas, puntuación de rendimiento 40..."

User: "¿Qué puedo hacer para mejorar las ventas?"
Agent: "Para Teclado Mecánico RGB: Opción 1: Mejorar visibilidad del producto e implementar campaña de marketing dirigida. Impacto esperado: aumentar ventas en 25-35% en 4-6 semanas..."
```

## Implementation Status

### Completed Tasks ✅
- [x] TypeScript interfaces and data models
- [x] Supabase client with authentication
- [x] Three main agent tools (overstock, underperforming, solutions)
- [x] Response formatter for voice output
- [x] Conversation context manager
- [x] Database migrations (3 tables)
- [x] Seed data script
- [x] Environment configuration
- [x] Spanish language STT configuration

### Optional Tasks (Marked with *)
- [ ] Property tests for authentication validation
- [ ] Property tests for overstock threshold consistency
- [ ] Property tests for underperforming sales accuracy
- [ ] Property tests for date range defaults
- [ ] Property tests for solution completeness
- [ ] Property tests for voice response clarity
- [ ] Property tests for request processing latency

## Database Schema Highlights

### Products Table
- Stores master product data
- Tracks current inventory and sales metrics
- Includes sales trend indicators

### Inventory Table (Simplified)
- Lot-level tracking with lot numbers
- Quantity on hand and reserved
- Expiration date management
- Warehouse location tracking
- Status management (active/discontinued/damaged/expired)

### Sales Table
- Links to specific inventory batches
- Tracks financial details (price, discounts, final amount)
- Payment method tracking
- Automatic calculation of totals

## Key Queries

### Find Overstock Products
```sql
SELECT id, name, category, current_inventory, avg_monthly_sales,
  ROUND(((current_inventory - (avg_monthly_sales * 2)) / (avg_monthly_sales * 2)) * 100, 2) as overstock_percentage
FROM products
WHERE current_inventory > (avg_monthly_sales * 2)
ORDER BY overstock_percentage DESC;
```

### Find Underperforming Products
```sql
SELECT id, name, category, total_sales_30d, avg_monthly_sales, sales_trend,
  ROUND((total_sales_30d / NULLIF(avg_monthly_sales, 0)) * 100, 2) as performance_percentage
FROM products
WHERE total_sales_30d < (avg_monthly_sales * 0.5)
ORDER BY total_sales_30d ASC;
```

### Expiring Products Alert
```sql
SELECT p.name, i.lot_number, 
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

## Troubleshooting

### Connection Issues
- Verify Supabase credentials in `.env.local`
- Check that Supabase project is active
- Ensure database tables are created (run migrations)

### Migration Errors
- Run migrations in order (001, 002, 003, 004)
- Check for existing tables before running migrations
- Verify Supabase connection before running migrations

### Agent Not Responding
- Check LiveKit credentials
- Verify OpenAI API key is set
- Check console logs for errors
- Ensure all dependencies are installed

## Next Steps

1. **Testing**: Run the agent and test all three tools
2. **Data Population**: Add real product data to the database
3. **Customization**: Adjust thresholds and parameters based on business needs
4. **Monitoring**: Track agent performance and user interactions
5. **Optimization**: Fine-tune LLM prompts based on user feedback

## Support

For issues or questions:
1. Check [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) for database details
2. Review [MIGRATIONS.md](./MIGRATIONS.md) for migration help
3. See [SEEDING.md](./SEEDING.md) for data seeding info
4. Check LiveKit Agents documentation: https://docs.livekit.io/agents/

## License

See [LICENSE](./LICENSE) file for details.
