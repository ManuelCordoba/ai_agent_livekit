/**
 * Response formatter for voice output
 * Ensures responses are clear, concise, and suitable for text-to-speech conversion
 */

export function formatForVoice(text: string): string {
  // Remove markdown formatting
  let formatted = text
    .replace(/\*\*/g, '') // Remove bold markers
    .replace(/\*/g, '') // Remove italic markers
    .replace(/_/g, '') // Remove underscores
    .replace(/`/g, '') // Remove backticks
    .replace(/~/g, ''); // Remove strikethrough

  // Remove emojis
  formatted = formatted.replace(/[\u{1F300}-\u{1F9FF}]/gu, '');

  // Remove special symbols that don't work well with TTS
  formatted = formatted.replace(/[#@&%$^]/g, '');

  // Clean up multiple spaces
  formatted = formatted.replace(/\s+/g, ' ').trim();

  // Ensure proper sentence structure
  formatted = formatted.replace(/([.!?])\s+([a-z])/g, '$1 $2');

  return formatted;
}

export function formatProductList(products: any[]): string {
  if (!products || products.length === 0) {
    return 'No products found.';
  }

  const formatted = products
    .map((p, index) => {
      const number = index + 1;
      if (p.productName && p.currentInventory !== undefined) {
        // Overstock format
        return `${number}. ${p.productName}: ${p.currentInventory} units in stock, average monthly sales ${p.averageMonthlySales} units`;
      } else if (p.productName && p.totalSalesVolume !== undefined) {
        // Underperforming format
        return `${number}. ${p.productName}: ${p.totalSalesVolume} units sold, performance score ${p.performanceScore}`;
      }
      return `${number}. ${p.productName || 'Unknown product'}`;
    })
    .join('. ');

  return formatForVoice(formatted);
}

export function formatSolutionsList(solutions: any[]): string {
  if (!solutions || solutions.length === 0) {
    return 'No solutions available.';
  }

  const grouped = solutions.reduce((acc: any, solution: any) => {
    if (!acc[solution.productId]) {
      acc[solution.productId] = [];
    }
    acc[solution.productId].push(solution);
    return acc;
  }, {});

  const formatted = Object.entries(grouped)
    .map(([productId, productSolutions]: [string, any]) => {
      const solutions = productSolutions as any[];
      const productName = solutions[0]?.productName || `Product ${productId}`;
      
      const solutionTexts = solutions
        .map((s, idx) => `Option ${idx + 1}: ${s.strategy}. Expected impact: ${s.expectedImpact}`)
        .join('. ');

      return `For ${productName}: ${solutionTexts}`;
    })
    .join('. ');

  return formatForVoice(formatted);
}

export function formatErrorMessage(error: string): string {
  const cleanError = error
    .replace(/Error:/g, '')
    .replace(/Failed to/g, 'Unable to')
    .trim();

  return formatForVoice(`I encountered an issue: ${cleanError}. Please try again or provide more details.`);
}
