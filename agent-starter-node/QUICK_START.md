# Quick Start Guide - Supermarket BI Agent

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies
```bash
cd agent-starter-node
pnpm install
```

### Step 2: Run Database Migrations
```bash
pnpm run migrate
```

This will create the 3 required tables (products, inventory, sales) in your Supabase database.

### Step 3: Seed Test Data (Optional)
```bash
pnpm run seed
```

This populates the database with 20 sample products for testing.

### Step 4: Start the Agent
```bash
pnpm run dev
```

## 🎤 Try These Voice Commands (in Spanish)

### Check Overstock
- "Hola, ¿qué productos tengo con exceso de inventario?"
- "Muéstrame los productos con sobrestockeado"
- "¿Cuáles productos tienen demasiado inventario?"

### Check Underperforming Products
- "¿Cuáles productos están vendiendo menos?"
- "Muéstrame los productos con bajo rendimiento"
- "¿Qué productos no se están vendiendo bien?"

### Get Solutions
- "Dame soluciones para estos productos"
- "¿Qué puedo hacer para mejorar las ventas?"
- "¿Cómo puedo reducir el inventario?"

## 📊 What's Included

### Sample Data (after seeding)
- **20 products** across 3 categories (Electronics, Office Equipment, Accessories)
- **5 overstock products** (Laptop, Monitor, Printer, USB cables, HDMI cables)
- **5 underperforming products** (Keyboard, Mouse, Monitor Stand, Desk Lamp, Phone Stand)
- **10 healthy products** (Webcam, Microphone, Headphones, etc.)
- **20+ inventory batches** with lot tracking
- **40+ sales records** with financial details

### Agent Capabilities
1. **Overstock Analysis** - Identifies products with > 2x average monthly sales
2. **Underperforming Detection** - Finds products with low sales in last 30 days
3. **Solution Generation** - Provides 2+ actionable recommendations per product

## 🔧 Configuration

All configuration is in `.env.local`:

```env
# LiveKit (already configured)
LIVEKIT_API_KEY="APIk4hAqtz66Rci"
LIVEKIT_API_SECRET="H7BLjtPRqfYfNHRqtfeXcDYgHs1xv4AKC6PuzOqsApxA"
LIVEKIT_URL="wss://erpproject-p9p3gkcl.livekit.cloud"

# Supabase (already configured)
SUPABASE_URL="https://ccviikagvrludauoimcn.supabase.co"
SUPABASE_KEY="sb_publishable_ZKOemuDYcARKW5wb17TIKw_oZnvCeDi"
```

## 📝 Available Scripts

```bash
# Start the agent in development mode
pnpm run dev

# Run database migrations
pnpm run migrate

# Seed the database with test data
pnpm run seed

# Build for production
pnpm run build

# Start production build
pnpm start
```

## 🗄️ Database Schema

### Products Table
- Master product data
- Current inventory levels
- Sales metrics and trends

### Inventory Table
- Lot-level tracking
- Expiration dates
- Warehouse locations
- Quantity management

### Sales Table
- Transaction history
- Batch tracking
- Financial details
- Discount tracking

See [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) for complete schema details.

## 🎯 Example Conversation Flow

```
User: "Hola, ¿qué productos tengo con exceso de inventario?"

Agent: "Tengo 5 productos con exceso de inventario:
1. Laptop Dell XPS 13: 150 unidades en stock, promedio mensual de ventas 10 unidades
2. Monitor LG 27 pulgadas: 120 unidades en stock, promedio mensual de ventas 8 unidades
3. Impresora HP LaserJet: 85 unidades en stock, promedio mensual de ventas 5 unidades
..."

User: "Dame soluciones para la laptop"

Agent: "Para Laptop Dell XPS 13 tengo dos opciones:

Opción 1: Implementar campaña promocional con descuento del 15-25% para aumentar velocidad de ventas. 
Impacto esperado: reducir inventario en 30-40% en 2-4 semanas.

Opción 2: Crear paquetes de productos con artículos complementarios como mouse, teclado o mochila. 
Impacto esperado: reducir inventario en 25-35% mientras aumenta el valor promedio de transacción."
```

## 🐛 Troubleshooting

### Common Issues

For detailed troubleshooting, see [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)

**Quick fixes:**

### "No matching pid found" error (Windows)
- Already fixed in package.json
- Run `pnpm install` if you still see it
- Safe to ignore - agent works correctly

### "Cannot connect to Supabase"
- Check that your Supabase project is active
- Verify credentials in `.env.local`
- Ensure migrations have been run

### "No products found"
- Run the seed script: `pnpm run seed`
- Or add products manually via Supabase Dashboard

### "Agent not responding"
- Check LiveKit credentials
- Verify OpenAI API key is set in your environment
- Check console logs for errors

## 📚 Documentation

- [SUPERMARKET_BI_AGENT.md](./SUPERMARKET_BI_AGENT.md) - Complete documentation
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) - Database schema details
- [MIGRATIONS.md](./MIGRATIONS.md) - Migration guide
- [SEEDING.md](./SEEDING.md) - Data seeding guide

## 🎉 Next Steps

1. **Test the agent** with the sample voice commands above
2. **Add real data** by replacing seed data with actual products
3. **Customize thresholds** in the agent tools based on your business needs
4. **Monitor performance** and adjust LLM prompts as needed
5. **Extend functionality** by adding more tools (e.g., sales forecasting, supplier analysis)

## 💡 Tips

- The agent speaks Spanish by default (configured in `agent.ts`)
- Responses are optimized for voice (no emojis, asterisks, or complex formatting)
- Context is preserved across conversation turns
- All three tools can be used in a single conversation

## 🆘 Need Help?

1. Check the [SUPERMARKET_BI_AGENT.md](./SUPERMARKET_BI_AGENT.md) for detailed documentation
2. Review the [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) for query examples
3. Visit LiveKit Agents docs: https://docs.livekit.io/agents/
4. Check Supabase docs: https://supabase.com/docs

---

**Ready to start?** Run `pnpm run migrate && pnpm run seed && pnpm run dev` and start talking to your agent! 🎤
