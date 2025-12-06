# Agente de Inteligencia de Negocios para Supermercados

## 🎯 ¿Qué es esto?

Un agente de IA con voz que ayuda a los dueños de supermercados a tomar decisiones basadas en datos. El agente analiza inventario y ventas para identificar:

- 📦 **Productos con exceso de inventario** (sobrestockeado)
- 📉 **Productos con bajo rendimiento** (ventas bajas)
- 💡 **Soluciones de negocio** (estrategias para mejorar)

## 🚀 Inicio Rápido

**Para instrucciones detalladas paso a paso, ver [COMO_EJECUTAR.md](./COMO_EJECUTAR.md)**

### 1. Instalar dependencias
```bash
cd agent-starter-node
pnpm install
```

### 2. Ejecutar migraciones de base de datos
```bash
pnpm run migrate
```

### 3. Poblar con datos de prueba (opcional)
```bash
pnpm run seed
```

### 4. Iniciar el agente
```bash
pnpm run dev
```

## 🎤 Comandos de Voz

### Revisar Sobrestockeado
- "Hola, ¿qué productos tengo con exceso de inventario?"
- "Muéstrame los productos sobrestockeados"
- "¿Cuáles productos tienen demasiado inventario?"

### Revisar Productos con Bajo Rendimiento
- "¿Cuáles productos están vendiendo menos?"
- "Muéstrame los productos con bajo rendimiento"
- "¿Qué productos no se están vendiendo bien?"

### Obtener Soluciones
- "Dame soluciones para estos productos"
- "¿Qué puedo hacer para mejorar las ventas?"
- "¿Cómo puedo reducir el inventario?"

## 📊 Datos de Prueba Incluidos

Después de ejecutar `pnpm run seed`:

- **20 productos** en 3 categorías (Electrónica, Equipo de Oficina, Accesorios)
- **5 productos sobrestockeados** (Laptop, Monitor, Impresora, Cables USB, Cables HDMI)
- **5 productos con bajo rendimiento** (Teclado, Mouse, Soporte de Monitor, Lámpara, Soporte de Teléfono)
- **10 productos saludables** (Webcam, Micrófono, Audífonos, etc.)
- **20+ lotes de inventario** con seguimiento
- **40+ registros de ventas** con detalles financieros

## 🗄️ Esquema de Base de Datos

### Tabla de Productos
- Datos maestros de productos
- Niveles de inventario actuales
- Métricas y tendencias de ventas

### Tabla de Inventario
- Seguimiento por lote
- Fechas de vencimiento
- Ubicaciones en almacén
- Gestión de cantidades

### Tabla de Ventas
- Historial de transacciones
- Seguimiento de lotes
- Detalles financieros
- Seguimiento de descuentos

## 🛠️ Tecnologías

- **Framework**: LiveKit Agents (Node.js/TypeScript)
- **Base de Datos**: Supabase (PostgreSQL)
- **LLM**: OpenAI GPT-4.1-mini
- **STT**: AssemblyAI (idioma español)
- **TTS**: Cartesia Sonic-3
- **VAD**: Silero VAD

## 📝 Scripts Disponibles

```bash
# Iniciar el agente en modo desarrollo
pnpm run dev

# Ejecutar migraciones de base de datos
pnpm run migrate

# Poblar la base de datos con datos de prueba
pnpm run seed

# Compilar para producción
pnpm run build

# Iniciar compilación de producción
pnpm start
```

## 📚 Documentación

- [QUICK_START.md](./QUICK_START.md) - Guía de inicio rápido (inglés)
- [SUPERMARKET_BI_AGENT.md](./SUPERMARKET_BI_AGENT.md) - Documentación completa (inglés)
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) - Detalles del esquema de base de datos
- [MIGRATIONS.md](./MIGRATIONS.md) - Guía de migraciones
- [SEEDING.md](./SEEDING.md) - Guía de población de datos

## 🎯 Ejemplo de Conversación

```
Usuario: "Hola, ¿qué productos tengo con exceso de inventario?"

Agente: "Tengo 5 productos con exceso de inventario:
1. Laptop Dell XPS 13: 150 unidades en stock, promedio mensual de ventas 10 unidades
2. Monitor LG 27 pulgadas: 120 unidades en stock, promedio mensual de ventas 8 unidades
3. Impresora HP LaserJet: 85 unidades en stock, promedio mensual de ventas 5 unidades
..."

Usuario: "Dame soluciones para la laptop"

Agente: "Para Laptop Dell XPS 13 tengo dos opciones:

Opción 1: Implementar campaña promocional con descuento del 15-25% para aumentar velocidad de ventas. 
Impacto esperado: reducir inventario en 30-40% en 2-4 semanas.

Opción 2: Crear paquetes de productos con artículos complementarios como mouse, teclado o mochila. 
Impacto esperado: reducir inventario en 25-35% mientras aumenta el valor promedio de transacción."
```

## 🔧 Configuración

Todo está configurado en `.env.local`:

```env
# LiveKit (ya configurado)
LIVEKIT_API_KEY="APIk4hAqtz66Rci"
LIVEKIT_API_SECRET="H7BLjtPRqfYfNHRqtfeXcDYgHs1xv4AKC6PuzOqsApxA"
LIVEKIT_URL="wss://erpproject-p9p3gkcl.livekit.cloud"

# Supabase (ya configurado)
SUPABASE_URL="https://ccviikagvrludauoimcn.supabase.co"
SUPABASE_KEY="sb_publishable_ZKOemuDYcARKW5wb17TIKw_oZnvCeDi"
```

## 🐛 Solución de Problemas

### "No se puede conectar a Supabase"
- Verifica que tu proyecto de Supabase esté activo
- Verifica las credenciales en `.env.local`
- Asegúrate de que las migraciones se hayan ejecutado

### "No se encontraron productos"
- Ejecuta el script de población: `pnpm run seed`
- O agrega productos manualmente vía el Dashboard de Supabase

### "El agente no responde"
- Verifica las credenciales de LiveKit
- Verifica que la clave API de OpenAI esté configurada
- Revisa los logs de la consola para errores

## 💡 Consejos

- El agente habla español por defecto (configurado en `agent.ts`)
- Las respuestas están optimizadas para voz (sin emojis, asteriscos o formato complejo)
- El contexto se preserva a través de los turnos de conversación
- Las tres herramientas pueden usarse en una sola conversación

## 🎉 Próximos Pasos

1. **Probar el agente** con los comandos de voz de ejemplo
2. **Agregar datos reales** reemplazando los datos de prueba con productos reales
3. **Personalizar umbrales** en las herramientas del agente según tus necesidades de negocio
4. **Monitorear rendimiento** y ajustar los prompts del LLM según sea necesario
5. **Extender funcionalidad** agregando más herramientas (ej: pronóstico de ventas, análisis de proveedores)

## 🆘 ¿Necesitas Ayuda?

1. **¿Tienes un error?** Revisa [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) para soluciones comunes
2. Revisa [SUPERMARKET_BI_AGENT.md](./SUPERMARKET_BI_AGENT.md) para documentación detallada
3. Revisa [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) para ejemplos de consultas
4. Visita la documentación de LiveKit Agents: https://docs.livekit.io/agents/
5. Revisa la documentación de Supabase: https://supabase.com/docs

---

**¿Listo para comenzar?** Ejecuta `pnpm run migrate && pnpm run seed && pnpm run dev` y ¡comienza a hablar con tu agente! 🎤
