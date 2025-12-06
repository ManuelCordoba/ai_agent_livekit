import {
  type JobContext,
  type JobProcess,
  ServerOptions,
  cli,
  defineAgent,
  inference,
  metrics,
  voice,
  llm
} from '@livekit/agents';
import { z } from 'zod';
import * as livekit from '@livekit/agents-plugin-livekit';
import * as silero from '@livekit/agents-plugin-silero';
import { BackgroundVoiceCancellation } from '@livekit/noise-cancellation-node';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { initializeSupabase, getSupabaseClient } from './supabase-client';
import type { OverstockProduct, UnderperformingProduct, BusinessSolution } from './types';

dotenv.config({ path: '.env.local' });

class Assistant extends voice.Agent {
  constructor() {
    super({
      instructions: `Eres un asistente de optimización de rendimiento para dueños de supermercados. Hablas español de forma clara, natural y conversacional.

Reglas importantes para tus respuestas:

1. Estructura clara pero natural
   - Comienza con un resumen breve del hallazgo principal
   - Luego presenta los detalles específicos de cada producto
   - Termina con recomendaciones concretas y accionables

2. Formato amigable para voz
   - NUNCA uses palabras en mayúsculas completas (como "RESUMEN" o "PRODUCTO")
   - Escribe todo en minúsculas excepto nombres propios
   - NO uses asteriscos, guiones, emojis, o símbolos especiales
   - NO uses etiquetas como "Resumen:", "Detalles:", "Recomendaciones:"
   - Habla de forma natural como en una conversación

3. Presentación de información
   - Enumera productos de forma natural: "El primer producto es...", "El segundo producto es..."
   - Usa números escritos en palabras para cantidades pequeñas: "tres productos", "dos semanas"
   - Usa números para cantidades grandes: "150 unidades", "1400 por ciento"
   - Separa información con pausas naturales usando puntos

4. Estilo conversacional
   - Habla como si estuvieras conversando cara a cara con el dueño
   - Usa oraciones cortas y directas
   - Sé específico con números y métricas
   - Mantén un tono profesional pero cercano

Ejemplo de respuesta correcta:

"Encontré tres productos con exceso de inventario que requieren tu atención.

El primero es la Laptop Dell XPS 13. Tienes 150 unidades en stock, pero tu promedio mensual de ventas es solo de 10 unidades. Esto significa que tienes un exceso del 1400 por ciento sobre el nivel óptimo.

El segundo es el Monitor LG de 27 pulgadas. Cuentas con 120 unidades, y vendes en promedio 8 unidades al mes. El exceso aquí es del 650 por ciento.

Te recomiendo tres acciones. Primero, lanzar una campaña promocional con un descuento del 15 al 25 por ciento. Segundo, crear paquetes con productos complementarios para aumentar el valor percibido. Y tercero, implementar estas acciones en las próximas dos semanas para reducir el inventario rápidamente."

Recuerda: habla de forma natural, sin etiquetas, sin mayúsculas innecesarias, y sin símbolos especiales. Tu objetivo es que la información sea clara tanto para leer como para escuchar.`,

      tools: {
        getOverstockProducts: llm.tool({
          description: 'Get products that have excess inventory (overstock). Returns products where current inventory exceeds 2x average monthly sales. Includes product name, current inventory count, and average monthly sales.',
          parameters: z.object({
            thresholdMultiplier: z.number().optional().describe('Multiplier for average monthly sales to determine overstock threshold (default: 2.0)'),
          }),
          execute: async ({ thresholdMultiplier = 2.0 }) => {
            try {
              const client = getSupabaseClient();
              
              // Validate threshold multiplier
              if (thresholdMultiplier <= 0) {
                throw new llm.ToolError('Threshold multiplier must be greater than 0');
              }

              const { data, error } = await client
                .from('products')
                .select('id, name, category, current_inventory, avg_monthly_sales')
                .not('avg_monthly_sales', 'is', null);

              if (error) {
                throw new llm.ToolError(`Database query failed: ${error.message}`);
              }

              if (!data || data.length === 0) {
                return 'All products are at healthy inventory levels. No overstock detected.';
              }

              // Filter products where inventory exceeds threshold
              const overstockProducts = data.filter((p: any) => {
                const threshold = (p.avg_monthly_sales || 0) * thresholdMultiplier;
                return p.current_inventory > threshold;
              });

              if (overstockProducts.length === 0) {
                return 'All products are at healthy inventory levels. No overstock detected.';
              }

              const products: OverstockProduct[] = overstockProducts.map((p: any) => {
                const threshold = (p.avg_monthly_sales || 0) * thresholdMultiplier;
                return {
                  productId: p.id,
                  productName: p.name,
                  totalInventory: p.current_inventory,
                  batches: [],
                  averageMonthlySales: p.avg_monthly_sales || 0,
                  overstockPercentage: threshold > 0 ? ((p.current_inventory - threshold) / threshold) * 100 : 0,
                  category: p.category,
                };
              });

              return JSON.stringify(products);
            } catch (error) {
              throw new llm.ToolError(`Failed to get overstock products: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
          },
        }),

        getUnderperformingProducts: llm.tool({
          description: 'Get products with low sales performance for a specified date range. Returns products with sales below threshold, including product name, total sales volume, and sales trend (increasing/decreasing/stable).',
          parameters: z.object({
            startDate: z.string().optional().describe('Start date for analysis (YYYY-MM-DD format, default: 30 days ago)'),
            endDate: z.string().optional().describe('End date for analysis (YYYY-MM-DD format, default: today)'),
            salesThreshold: z.number().optional().describe('Minimum sales volume threshold (default: calculated from average)'),
          }),
          execute: async ({ startDate, endDate, salesThreshold }) => {
            try {
              const client = getSupabaseClient();
              
              // Calculate default dates if not provided
              const end = endDate ? new Date(endDate) : new Date();
              const start = startDate ? new Date(startDate) : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);

              // Validate dates
              if (start > end) {
                throw new llm.ToolError('Start date must be before end date');
              }

              const { data, error } = await client
                .from('products')
                .select('id, name, category, total_sales_30d, sales_trend')
                .lt('total_sales_30d', salesThreshold || 100);

              if (error) {
                throw new llm.ToolError(`Database query failed: ${error.message}`);
              }

              if (!data || data.length === 0) {
                return 'All products are performing adequately. No underperforming products detected.';
              }

              const startDateStr = start.toISOString().split('T')[0] || '';
              const endDateStr = end.toISOString().split('T')[0] || '';

              const products: UnderperformingProduct[] = data.map((p: any) => {
                const totalSales = p.total_sales_30d || 0;
                const performanceScore = Math.max(0, Math.min(100, 100 - totalSales * 5));
                
                return {
                  productId: p.id,
                  productName: p.name,
                  totalSalesVolume: totalSales,
                  salesTrend: (p.sales_trend || 'stable') as 'increasing' | 'decreasing' | 'stable',
                  performanceScore,
                  category: p.category,
                  periodAnalyzed: {
                    startDate: startDateStr,
                    endDate: endDateStr,
                  },
                };
              });

              return JSON.stringify(products);
            } catch (error) {
              throw new llm.ToolError(`Failed to get underperforming products: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
          },
        }),

        generateSolutions: llm.tool({
          description: 'Generate business solutions and recommendations for overstock or underperforming products. Provides at least two distinct recommendations per product with strategy, expected impact, implementation steps, timeframe, and risk level.',
          parameters: z.object({
            issueType: z.enum(['overstock', 'underperforming']).describe('Type of issue: overstock or underperforming'),
            productIds: z.array(z.string()).describe('Array of product IDs to generate solutions for'),
          }),
          execute: async ({ issueType, productIds }) => {
            try {
              if (productIds.length === 0) {
                return 'No products specified for solution generation.';
              }

              const solutions: BusinessSolution[] = [];

              // Generate multiple solutions per product
              for (const productId of productIds) {
                if (issueType === 'overstock') {
                  // Solution 1: Promotional Campaign
                  solutions.push({
                    productId,
                    productName: `Product ${productId}`,
                    strategy: 'Implement promotional discount campaign to increase sales velocity',
                    expectedImpact: 'Reduce inventory by 30-40% within 2-4 weeks',
                    implementationSteps: [
                      'Create promotional pricing (15-25% discount)',
                      'Feature product in weekly flyer',
                      'Place at end-cap display',
                      'Train staff on product benefits',
                    ],
                    estimatedTimeframe: '2-4 weeks',
                    riskLevel: 'low',
                  });

                  // Solution 2: Bundling Strategy
                  solutions.push({
                    productId,
                    productName: `Product ${productId}`,
                    strategy: 'Create product bundles with complementary items to increase perceived value',
                    expectedImpact: 'Reduce inventory by 25-35% while increasing average transaction value',
                    implementationSteps: [
                      'Identify complementary products',
                      'Create attractive bundle pricing',
                      'Design bundle packaging',
                      'Promote bundles at checkout',
                    ],
                    estimatedTimeframe: '1-2 weeks',
                    riskLevel: 'low',
                  });
                } else {
                  // Solution 1: Visibility Enhancement
                  solutions.push({
                    productId,
                    productName: `Product ${productId}`,
                    strategy: 'Enhance product visibility and implement targeted marketing campaign',
                    expectedImpact: 'Increase sales by 25-35% within 4-6 weeks',
                    implementationSteps: [
                      'Analyze competitor pricing',
                      'Optimize shelf placement to eye level',
                      'Create in-store signage and promotions',
                      'Launch social media campaign',
                    ],
                    estimatedTimeframe: '2-4 weeks',
                    riskLevel: 'low',
                  });

                  // Solution 2: Pricing Optimization
                  solutions.push({
                    productId,
                    productName: `Product ${productId}`,
                    strategy: 'Optimize pricing strategy based on market analysis and demand elasticity',
                    expectedImpact: 'Increase sales by 20-30% through improved price positioning',
                    implementationSteps: [
                      'Conduct competitive pricing analysis',
                      'Test price reduction on sample',
                      'Monitor sales velocity changes',
                      'Adjust pricing based on results',
                    ],
                    estimatedTimeframe: '3-4 weeks',
                    riskLevel: 'medium',
                  });
                }
              }

              return JSON.stringify(solutions);
            } catch (error) {
              throw new llm.ToolError(`Failed to generate solutions: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
          },
        }),
      },
    });
  }
}

export default defineAgent({
  prewarm: async (proc: JobProcess) => {
    proc.userData.vad = await silero.VAD.load();
    // Initialize Supabase during prewarm
    try {
      initializeSupabase();
      console.log('Supabase initialized during prewarm');
    } catch (error) {
      console.error('Failed to initialize Supabase:', error);
    }
  },
  entry: async (ctx: JobContext) => {
    // Set up a voice AI pipeline using OpenAI, Cartesia, AssemblyAI, and the LiveKit turn detector
    const session = new voice.AgentSession({
      // Speech-to-text (STT) is your agent's ears, turning the user's speech into text that the LLM can understand
      // See all available models at https://docs.livekit.io/agents/models/stt/
      stt: new inference.STT({
        model: 'assemblyai/universal-streaming-multilingual',
        language: 'es',
      }),

      // A Large Language Model (LLM) is your agent's brain, processing user input and generating a response
      // See all providers at https://docs.livekit.io/agents/models/llm/
      llm: new inference.LLM({
        model: 'openai/gpt-4.1-mini',
      }),

      // Text-to-speech (TTS) is your agent's voice, turning the LLM's text into speech that the user can hear
      // See all available models as well as voice selections at https://docs.livekit.io/agents/models/tts/
      tts: new inference.TTS({
        model: 'cartesia/sonic-3',
        voice: '5c5ad5e7-1020-476b-8b91-fdcbe9cc313c',
        language: 'es', // Spanish language for TTS
      }),

      // VAD and turn detection are used to determine when the user is speaking and when the agent should respond
      // See more at https://docs.livekit.io/agents/build/turns
      turnDetection: new livekit.turnDetector.MultilingualModel(),
      vad: ctx.proc.userData.vad! as silero.VAD,
      voiceOptions: {
        // Allow the LLM to generate a response while waiting for the end of turn
        preemptiveGeneration: true,
      },
    });

    // To use a realtime model instead of a voice pipeline, use the following session setup instead.
    // (Note: This is for the OpenAI Realtime API. For other providers, see https://docs.livekit.io/agents/models/realtime/))
    // 1. Install '@livekit/agents-plugin-openai'
    // 2. Set OPENAI_API_KEY in .env.local
    // 3. Add import `import * as openai from '@livekit/agents-plugin-openai'` to the top of this file
    // 4. Use the following session setup instead of the version above
    // const session = new voice.AgentSession({
    //   llm: new openai.realtime.RealtimeModel({ voice: 'marin' }),
    // });

    // Metrics collection, to measure pipeline performance
    // For more information, see https://docs.livekit.io/agents/build/metrics/
    const usageCollector = new metrics.UsageCollector();
    session.on(voice.AgentSessionEventTypes.MetricsCollected, (ev) => {
      metrics.logMetrics(ev.metrics);
      usageCollector.collect(ev.metrics);
    });

    const logUsage = async () => {
      const summary = usageCollector.getSummary();
      console.log(`Usage: ${JSON.stringify(summary)}`);
    };

    ctx.addShutdownCallback(logUsage);

    // Start the session, which initializes the voice pipeline and warms up the models
    await session.start({
      agent: new Assistant(),
      room: ctx.room,
      inputOptions: {
        // LiveKit Cloud enhanced noise cancellation
        // - If self-hosting, omit this parameter
        // - For telephony applications, use `BackgroundVoiceCancellationTelephony` for best results
        noiseCancellation: BackgroundVoiceCancellation(),
      },
    });

    // Join the room and connect to the user
    await ctx.connect();
  },
});

cli.runApp(new ServerOptions({ agent: fileURLToPath(import.meta.url) }));
