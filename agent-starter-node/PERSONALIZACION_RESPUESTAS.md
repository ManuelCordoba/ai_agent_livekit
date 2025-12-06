# Personalización de Respuestas del Agente

## 📝 Cómo Mejorar las Respuestas del UI

Esta guía te ayudará a personalizar cómo el agente presenta la información para que sea más clara y fácil de entender en la interfaz de usuario.

---

## 🎨 Formato Actual (Mejorado)

El agente ahora está configurado para:

### ✅ Estructura Clara
- **Resumen ejecutivo** al inicio (1-2 líneas)
- **Detalles específicos** con números concretos
- **Análisis** de causas cuando aplica
- **Recomendaciones** accionables al final

### ✅ Formato Legible
- Saltos de línea entre secciones
- Listas numeradas para múltiples items
- Etiquetas claras ("Producto 1:", "Producto 2:")
- Sin asteriscos, emojis o símbolos especiales
- Oraciones cortas y directas

---

## 🔧 Personalización Avanzada

### Opción 1: Modificar las Instrucciones del Agente

Edita `src/agent.ts` en la sección `instructions`:

```typescript
instructions: `Eres un asistente de optimización...

FORMATO DE RESPUESTAS:
1. RESUMEN EJECUTIVO (1-2 líneas)
2. DETALLES ESPECÍFICOS
3. ANÁLISIS (si aplica)
4. RECOMENDACIONES (si aplica)

// Agrega tus propias reglas aquí
REGLAS PERSONALIZADAS:
- Siempre menciona el impacto financiero estimado
- Incluye comparaciones con el mes anterior
- Sugiere acciones para las próximas 24 horas
`,
```

---

### Opción 2: Agregar Formato Específico por Tipo de Consulta

Puedes personalizar el formato según el tipo de consulta:

#### Para Productos con Overstock:

```typescript
instructions: `...

FORMATO PARA OVERSTOCK:
"Resumen: [X] productos con exceso de inventario, valor total estimado: [Y]

Detalles por producto:
Producto 1: [Nombre]
- Stock actual: [número] unidades
- Stock óptimo: [número] unidades
- Exceso: [número] unidades ([porcentaje]%)
- Valor inmovilizado: $[monto]
- Días de inventario: [número] días

Acciones inmediatas:
1. [Acción específica] - Impacto: [resultado esperado]
2. [Acción específica] - Impacto: [resultado esperado]

Plazo recomendado: [timeframe]"
`,
```

#### Para Productos con Bajo Rendimiento:

```typescript
instructions: `...

FORMATO PARA UNDERPERFORMING:
"Resumen: [X] productos con ventas por debajo del objetivo

Análisis de rendimiento:
Producto 1: [Nombre]
- Ventas últimos 30 días: [número] unidades
- Objetivo mensual: [número] unidades
- Déficit: [porcentaje]%
- Tendencia: [aumentando/disminuyendo/estable]
- Posibles causas: [lista breve]

Estrategias de mejora:
1. [Estrategia] - Costo: [bajo/medio/alto] - Tiempo: [días]
2. [Estrategia] - Costo: [bajo/medio/alto] - Tiempo: [días]

Prioridad: [alta/media/baja]"
`,
```

---

## 🎯 Ejemplos de Personalización

### Ejemplo 1: Agregar Métricas Financieras

```typescript
instructions: `...

SIEMPRE INCLUYE:
- Valor monetario del inventario
- Costo de oportunidad
- ROI estimado de las recomendaciones
- Impacto en flujo de caja

Ejemplo:
"Laptop Dell XPS 13
- Inventario: 150 unidades
- Valor inmovilizado: $194,850 USD
- Costo de oportunidad mensual: $1,949 USD (1% del valor)
- ROI de promoción: 300% en 4 semanas"
`,
```

---

### Ejemplo 2: Agregar Comparaciones Temporales

```typescript
instructions: `...

COMPARACIONES:
Siempre compara con:
- Mismo período mes anterior
- Mismo período año anterior
- Promedio de la categoría

Ejemplo:
"Monitor LG 27 pulgadas
- Ventas este mes: 5 unidades
- Ventas mes anterior: 12 unidades (-58%)
- Ventas mismo mes año pasado: 15 unidades (-67%)
- Promedio categoría: 20 unidades/mes"
`,
```

---

### Ejemplo 3: Agregar Priorización

```typescript
instructions: `...

SISTEMA DE PRIORIDAD:
Clasifica cada producto como:
- 🔴 URGENTE: Requiere acción inmediata (próximas 24-48h)
- 🟡 IMPORTANTE: Requiere acción esta semana
- 🟢 MONITOREAR: Revisar en 2 semanas

Criterios:
- URGENTE: Productos perecederos cerca de vencer, exceso >200%
- IMPORTANTE: Exceso >100%, ventas <50% del objetivo
- MONITOREAR: Exceso <100%, ventas 50-80% del objetivo
`,
```

---

## 📊 Formato para Diferentes Canales

### Para Voz (TTS)
```typescript
// Respuestas más cortas y conversacionales
"Encontré tres productos con exceso de inventario. 
El primero es la Laptop Dell con 150 unidades, 
cuando normalmente vendes 10 al mes.
Te recomiendo hacer una promoción del 20 por ciento 
en las próximas dos semanas."
```

### Para Texto (UI)
```typescript
// Respuestas más detalladas y estructuradas
"RESUMEN: 3 productos con exceso de inventario

PRODUCTO 1: Laptop Dell XPS 13
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Stock actual: 150 unidades
Stock óptimo: 20 unidades
Exceso: 130 unidades (650%)
Valor: $194,850 USD

RECOMENDACIÓN:
→ Promoción 20% descuento
→ Plazo: 2 semanas
→ Impacto esperado: -40% inventario"
```

---

## 🎨 Personalización Visual (Frontend)

Si tienes un frontend web, puedes mejorar la presentación:

### CSS para Respuestas del Agente

```css
.agent-response {
  font-family: 'Inter', sans-serif;
  line-height: 1.6;
  color: #2d3748;
}

.agent-response h3 {
  color: #1a202c;
  font-weight: 600;
  margin-top: 1.5rem;
  margin-bottom: 0.5rem;
}

.agent-response .product-item {
  background: #f7fafc;
  border-left: 4px solid #4299e1;
  padding: 1rem;
  margin: 1rem 0;
  border-radius: 4px;
}

.agent-response .metric {
  display: flex;
  justify-content: space-between;
  padding: 0.25rem 0;
}

.agent-response .metric-label {
  color: #718096;
  font-weight: 500;
}

.agent-response .metric-value {
  color: #2d3748;
  font-weight: 600;
}

.agent-response .recommendation {
  background: #edf2f7;
  border-left: 4px solid #48bb78;
  padding: 1rem;
  margin: 1rem 0;
  border-radius: 4px;
}

.agent-response .priority-urgent {
  border-left-color: #f56565;
}

.agent-response .priority-important {
  border-left-color: #ed8936;
}

.agent-response .priority-monitor {
  border-left-color: #48bb78;
}
```

### Componente React (Ejemplo)

```typescript
interface AgentResponseProps {
  text: string;
}

export function AgentResponse({ text }: AgentResponseProps) {
  // Parsear la respuesta del agente
  const sections = parseAgentResponse(text);
  
  return (
    <div className="agent-response">
      {sections.summary && (
        <div className="summary">
          <h3>Resumen</h3>
          <p>{sections.summary}</p>
        </div>
      )}
      
      {sections.products && sections.products.map((product, idx) => (
        <div key={idx} className="product-item">
          <h4>{product.name}</h4>
          {product.metrics.map((metric, i) => (
            <div key={i} className="metric">
              <span className="metric-label">{metric.label}:</span>
              <span className="metric-value">{metric.value}</span>
            </div>
          ))}
        </div>
      ))}
      
      {sections.recommendations && (
        <div className="recommendation">
          <h3>Recomendaciones</h3>
          <ol>
            {sections.recommendations.map((rec, idx) => (
              <li key={idx}>{rec}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
```

---

## 🔄 Iteración y Mejora

### Proceso de Mejora Continua

1. **Recopila feedback** de los usuarios
2. **Identifica patrones** en las preguntas más comunes
3. **Ajusta las instrucciones** del agente
4. **Prueba** con usuarios reales
5. **Itera** basándote en los resultados

### Métricas para Evaluar

- ✅ Tiempo para entender la respuesta
- ✅ Número de preguntas de seguimiento
- ✅ Satisfacción del usuario
- ✅ Acciones tomadas basadas en recomendaciones

---

## 📝 Plantillas de Respuesta

### Plantilla 1: Análisis de Inventario

```
ANÁLISIS DE INVENTARIO - [Fecha]

Resumen: [X] productos requieren atención

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PRODUCTO: [Nombre]
Categoría: [Categoría]

Métricas Actuales:
• Stock: [número] unidades
• Ventas 30d: [número] unidades
• Tendencia: [↑↓→]
• Rotación: [número] días

Comparación:
• vs. Mes anterior: [+/-X%]
• vs. Objetivo: [+/-X%]

Estado: [🔴 URGENTE / 🟡 IMPORTANTE / 🟢 OK]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ACCIONES RECOMENDADAS:

1. [Acción]
   → Impacto: [resultado]
   → Plazo: [tiempo]
   → Costo: [bajo/medio/alto]

2. [Acción]
   → Impacto: [resultado]
   → Plazo: [tiempo]
   → Costo: [bajo/medio/alto]

Próxima revisión: [fecha]
```

### Plantilla 2: Reporte de Rendimiento

```
REPORTE DE RENDIMIENTO - [Período]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📊 MÉTRICAS GENERALES

Total productos analizados: [X]
Productos con buen rendimiento: [X] ([%])
Productos que requieren atención: [X] ([%])

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🔴 PRODUCTOS PRIORITARIOS

[Nombre 1]
• Problema: [descripción breve]
• Impacto: $[monto] en riesgo
• Acción: [recomendación específica]

[Nombre 2]
• Problema: [descripción breve]
• Impacto: $[monto] en riesgo
• Acción: [recomendación específica]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💡 OPORTUNIDADES

• [Oportunidad 1]: [descripción]
• [Oportunidad 2]: [descripción]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📅 PLAN DE ACCIÓN

Esta semana:
1. [Acción inmediata]
2. [Acción inmediata]

Próximas 2 semanas:
1. [Acción a mediano plazo]
2. [Acción a mediano plazo]
```

---

## 🚀 Implementación Rápida

Para aplicar estos cambios inmediatamente:

1. **Edita `src/agent.ts`** con las nuevas instrucciones
2. **Reinicia el agente**: `pnpm run dev`
3. **Prueba con comandos de voz**
4. **Ajusta según feedback**

---

## 📚 Recursos Adicionales

- [Guía de Prompting de OpenAI](https://platform.openai.com/docs/guides/prompt-engineering)
- [Best Practices para Conversational AI](https://docs.livekit.io/agents/best-practices/)
- [Diseño de Interfaces Conversacionales](https://www.nngroup.com/articles/conversational-interfaces/)

---

**Última actualización**: Diciembre 6, 2024
