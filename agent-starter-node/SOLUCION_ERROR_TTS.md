# Solución: Error de Conexión TTS (Text-to-Speech)

## 🚨 Error

```
[WARN] failed to synthesize speech, retrying
[ERROR] APIConnectionError: Error connecting to LiveKit WebSocket
```

## 🔍 ¿Qué significa?

El agente **está funcionando correctamente** (puede escucharte y procesar tu voz), pero **no puede conectarse al servicio de síntesis de voz** (TTS) de LiveKit para responder con audio.

**Resultado**: El agente procesa tus comandos pero no puede hablar de vuelta.

---

## ✅ Soluciones Rápidas

### Solución 1: Verificar Credenciales de LiveKit (Más Común)

Las credenciales de LiveKit pueden haber expirado o ser incorrectas.

**Pasos:**

1. **Ve a LiveKit Cloud Dashboard**
   - Abre: https://cloud.livekit.io/
   - Inicia sesión con tu cuenta

2. **Verifica tu proyecto**
   - Asegúrate de que tu proyecto esté activo
   - Ve a "Settings" → "Keys"

3. **Genera nuevas credenciales** (si es necesario)
   - Click en "Create New Key"
   - Copia el API Key y API Secret

4. **Actualiza `.env.local`**
   ```env
   LIVEKIT_API_KEY="tu-nueva-api-key"
   LIVEKIT_API_SECRET="tu-nuevo-secret"
   LIVEKIT_URL="wss://tu-proyecto.livekit.cloud"
   ```

5. **Reinicia el agente**
   ```bash
   # Detén el agente (Ctrl+C en la terminal)
   pnpm run dev
   ```

---

### Solución 2: Verificar Conexión a Internet

**Prueba tu conexión:**

```bash
# Windows PowerShell
Test-Connection -ComputerName agent-gateway.livekit.cloud -Count 4

# O en navegador
# Abre: https://agent-gateway.livekit.cloud/
# Deberías ver una respuesta (aunque sea un error 404)
```

**Si no hay conexión:**
- Verifica tu conexión a internet
- Verifica que no estés detrás de un firewall corporativo
- Prueba con otra red (ej: hotspot de celular)

---

### Solución 3: Verificar Firewall/Proxy

**El problema puede ser:**
- Firewall bloqueando conexiones WebSocket
- Proxy corporativo bloqueando el tráfico
- Antivirus bloqueando la conexión

**Solución:**

1. **Desactiva temporalmente el firewall** (para probar)
   - Windows: Settings → Windows Security → Firewall
   - Desactiva temporalmente
   - Prueba el agente
   - Reactiva el firewall

2. **Agrega excepción al firewall**
   - Permite conexiones a: `agent-gateway.livekit.cloud`
   - Puerto: 443 (HTTPS/WSS)

3. **Si estás en red corporativa**
   - Contacta a IT para permitir conexiones WebSocket
   - O prueba desde otra red

---

### Solución 4: Usar TTS Alternativo (Workaround)

Si LiveKit TTS no funciona, puedes usar OpenAI TTS temporalmente.

**Edita `src/agent.ts`:**

<function_calls>
<invoke name="readFile">
<parameter name="explanation">Reading agent.ts to show the TTS configuration section