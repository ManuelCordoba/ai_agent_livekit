# Troubleshooting Guide - Supermarket BI Agent

## Common Issues and Solutions

### 1. Error: "No matching pid found" (Windows)

**Síntoma:**
```
Error: No matching pid found
at C:\...\pidusage\lib\gwmi.js:79:21
code: 'ENOENT'
```

**Causa:** 
Este es un problema conocido de la librería `pidusage` en Windows. Es un error de monitoreo de métricas del sistema que no afecta la funcionalidad del agente.

**Solución:**
Ya está solucionado en el `package.json` con:
```json
"pnpm": {
  "overrides": {
    "pidusage": "^3.0.2"
  }
}
```

Si aún ves el error, ejecuta:
```bash
pnpm install
```

**Nota:** El agente funciona correctamente incluso si ves este error. Puedes ignorarlo de forma segura.

---

### 2. Error: "Missing SUPABASE_URL" o "Missing SUPABASE_KEY"

**Síntoma:**
```
Missing SUPABASE_URL. Please set SUPABASE_URL in .env.local
```

**Causa:** 
Las credenciales de Supabase no están configuradas en el archivo `.env.local`.

**Solución:**
1. Verifica que el archivo `.env.local` existe en la raíz del proyecto
2. Asegúrate de que contiene:
```env
SUPABASE_URL="https://tu-proyecto.supabase.co"
SUPABASE_KEY="tu-clave-publica"
```
3. Reinicia el agente

---

### 3. Error: "Database query failed" o "relation does not exist"

**Síntoma:**
```
Database query failed: relation "products" does not exist
```

**Causa:** 
Las tablas de la base de datos no han sido creadas.

**Solución:**
Ejecuta las migraciones:
```bash
pnpm run migrate
```

O manualmente en Supabase Dashboard:
1. Ve a SQL Editor
2. Ejecuta cada archivo de migración en orden:
   - `001_create_products_table.sql`
   - `002_create_inventory_table.sql`
   - `003_create_sales_table.sql`
   - `004_seed_data.sql`

---

### 4. Error: "All products are at healthy inventory levels"

**Síntoma:**
El agente responde que no hay productos con problemas, pero esperabas ver resultados.

**Causa:** 
La base de datos está vacía o no tiene datos de prueba.

**Solución:**
Ejecuta el script de población:
```bash
pnpm run seed
```

Esto agregará 20 productos de prueba con diferentes niveles de inventario y ventas.

---

### 5. Error: "job is unresponsive"

**Síntoma:**
```
WARN (1252): job is unresponsive
```

**Causa:** 
El agente está procesando una operación que toma más tiempo del esperado. Esto es normal durante:
- Primera ejecución (carga de modelos)
- Consultas complejas a la base de datos
- Generación de respuestas largas

**Solución:**
Este es solo un warning. El agente continuará funcionando. No requiere acción.

---

### 6. Error de conexión a Supabase

**Síntoma:**
```
Supabase connection test failed
```

**Causa:** 
Problemas de red o credenciales incorrectas.

**Solución:**
1. Verifica tu conexión a internet
2. Confirma que tu proyecto de Supabase está activo
3. Verifica las credenciales en `.env.local`
4. Prueba acceder a Supabase Dashboard manualmente
5. Verifica que la clave sea la **clave pública** (anon key), no la clave de servicio

---

### 7. El agente no responde en español

**Síntoma:**
El agente responde en inglés en lugar de español.

**Causa:** 
Configuración incorrecta del STT.

**Solución:**
Verifica en `src/agent.ts` que el STT esté configurado con:
```typescript
stt: new inference.STT({
  model: 'assemblyai/universal-streaming',
  language: 'es',
}),
```

---

### 8. Error: "Cannot find module" o "Module not found"

**Síntoma:**
```
Error: Cannot find module '@livekit/agents'
```

**Causa:** 
Dependencias no instaladas.

**Solución:**
```bash
pnpm install
```

Si el problema persiste:
```bash
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

---

### 9. Error de TypeScript durante compilación

**Síntoma:**
```
error TS2307: Cannot find module './types'
```

**Causa:** 
Archivos TypeScript no compilados o rutas incorrectas.

**Solución:**
```bash
pnpm run build
```

Para desarrollo, usa:
```bash
pnpm run dev
```

---

### 10. El agente no encuentra productos underperforming

**Síntoma:**
El agente dice "All products are performing adequately" pero esperabas ver productos con bajo rendimiento.

**Causa:** 
El umbral de ventas (`salesThreshold`) es demasiado bajo.

**Solución:**
El agente usa un umbral por defecto. Puedes:
1. Ajustar los datos de prueba en `migrations/004_seed_data.sql`
2. Modificar el umbral en `src/agent.ts` en la función `getUnderperformingProducts`
3. Pedir al agente que use un umbral más alto: "Muéstrame productos con menos de 50 ventas"

---

### 11. Error: "OPENAI_API_KEY not found"

**Síntoma:**
```
Error: OPENAI_API_KEY environment variable is not set
```

**Causa:** 
La clave API de OpenAI no está configurada.

**Solución:**
Agrega a `.env.local`:
```env
OPENAI_API_KEY="sk-..."
```

**Nota:** LiveKit Agents puede usar su propia configuración de OpenAI. Verifica la documentación de LiveKit.

---

### 12. Error: "failed to synthesize speech" / "Error connecting to LiveKit WebSocket"

**Síntoma:**
```
WARN: failed to synthesize speech, retrying
ERROR: APIConnectionError: Error connecting to LiveKit WebSocket
```

**Causa:** 
Problema de conexión con el servicio TTS de LiveKit. Puede ser:
- Problema de red o firewall
- Credenciales de LiveKit expiradas o incorrectas
- Servicio de LiveKit temporalmente no disponible
- Límite de rate excedido

**Solución:**

**Paso 1: Verificar conexión a internet**
```bash
# Verifica que puedes acceder a LiveKit
ping agent-gateway.livekit.cloud
```

**Paso 2: Verificar credenciales de LiveKit**
1. Ve a [LiveKit Cloud Dashboard](https://cloud.livekit.io/)
2. Verifica que tu proyecto esté activo
3. Genera nuevas credenciales si es necesario
4. Actualiza `.env.local` con las nuevas credenciales:
```env
LIVEKIT_API_KEY="tu-nueva-api-key"
LIVEKIT_API_SECRET="tu-nuevo-secret"
LIVEKIT_URL="wss://tu-proyecto.livekit.cloud"
```

**Paso 3: Reiniciar el agente**
```bash
# Detén el agente (Ctrl+C)
# Reinicia
pnpm run dev
```

**Paso 4: Verificar firewall**
- Asegúrate de que tu firewall permite conexiones WebSocket
- Verifica que no estés detrás de un proxy corporativo que bloquee WebSockets
- Prueba desactivar temporalmente el firewall para verificar

**Paso 5: Esperar y reintentar**
Si el servicio de LiveKit está temporalmente no disponible:
- Espera 5-10 minutos
- Verifica el [status de LiveKit](https://status.livekit.io/)
- Reintenta la conexión

**Workaround temporal**: Si el problema persiste, puedes usar un modelo TTS diferente:
```typescript
// En src/agent.ts, cambia:
tts: new inference.TTS({
  model: 'openai/tts-1',  // Usar OpenAI TTS en lugar de Cartesia
  voice: 'alloy',
}),
```

---

### 13. Problemas de audio/micrófono

**Síntoma:**
El agente no escucha o no responde a comandos de voz.

**Causa:** 
Problemas de configuración de audio o permisos.

**Solución:**
1. Verifica que tu micrófono esté conectado y funcionando
2. Verifica permisos del navegador para acceder al micrófono
3. Prueba con otro navegador
4. Verifica la configuración de LiveKit en el dashboard

---

## Logs y Debugging

### Ver logs detallados

El agente imprime logs en la consola. Para más detalles:

```bash
# En desarrollo
pnpm run dev

# Los logs mostrarán:
# - Inicialización de Supabase
# - Ejecución de herramientas
# - Métricas del LLM
# - Errores de base de datos
```

### Verificar conexión a Supabase

Puedes probar la conexión manualmente:

```typescript
import { testSupabaseConnection } from './src/supabase-client';

const isConnected = await testSupabaseConnection();
console.log('Connected:', isConnected);
```

### Verificar datos en Supabase

1. Ve a Supabase Dashboard
2. Abre Table Editor
3. Verifica que existan las tablas: `products`, `inventory`, `sales`
4. Verifica que tengan datos

---

## Comandos Útiles

```bash
# Reinstalar dependencias
pnpm install

# Limpiar y reconstruir
pnpm run clean && pnpm run build

# Ejecutar migraciones
pnpm run migrate

# Poblar base de datos
pnpm run seed

# Iniciar en desarrollo
pnpm run dev

# Ver errores de TypeScript
pnpm run typecheck

# Formatear código
pnpm run format
```

---

## Obtener Ayuda

Si ninguna de estas soluciones funciona:

1. **Revisa los logs completos** - Busca el primer error que aparece
2. **Verifica la documentación**:
   - [SUPERMARKET_BI_AGENT.md](./SUPERMARKET_BI_AGENT.md)
   - [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)
   - [MIGRATIONS.md](./MIGRATIONS.md)
3. **Verifica la documentación de LiveKit**: https://docs.livekit.io/agents/
4. **Verifica la documentación de Supabase**: https://supabase.com/docs

---

## Problemas Conocidos

### Windows
- ✅ Error de `pidusage` - Solucionado con override en package.json
- ⚠️ Algunos comandos bash no funcionan - Usa PowerShell o CMD

### macOS/Linux
- ✅ Todo funciona correctamente

### Navegadores
- ✅ Chrome/Edge - Recomendado
- ✅ Firefox - Funciona bien
- ⚠️ Safari - Puede tener problemas con WebRTC

---

## Prevención de Problemas

### Antes de iniciar el agente:

1. ✅ Verifica que `.env.local` existe y tiene las credenciales correctas
2. ✅ Ejecuta `pnpm install` para instalar dependencias
3. ✅ Ejecuta `pnpm run migrate` para crear las tablas
4. ✅ Ejecuta `pnpm run seed` para poblar datos de prueba
5. ✅ Verifica que Supabase está activo en el dashboard

### Durante el desarrollo:

1. ✅ Usa `pnpm run dev` en lugar de `pnpm start`
2. ✅ Revisa los logs en la consola
3. ✅ Verifica los datos en Supabase Dashboard
4. ✅ Prueba las consultas SQL manualmente si hay problemas

---

**Última actualización:** Diciembre 2024
