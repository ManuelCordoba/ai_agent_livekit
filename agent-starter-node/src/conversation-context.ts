/**
 * Conversation context management
 * Maintains conversation history and context across multiple turns
 */

import type { OverstockProduct, UnderperformingProduct, BusinessSolution } from './types';

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ConversationState {
  messages: ConversationMessage[];
  lastOverstockResults?: OverstockProduct[];
  lastUnderperformingResults?: UnderperformingProduct[];
  lastSolutions?: BusinessSolution[];
  currentTopic?: 'overstock' | 'underperforming' | 'solutions' | null;
}

export class ConversationContextManager {
  private state: ConversationState = {
    messages: [],
    currentTopic: null,
  };

  private maxMessages = 50; // Keep last 50 messages for context

  addMessage(role: 'user' | 'assistant', content: string): void {
    this.state.messages.push({
      role,
      content,
      timestamp: new Date(),
    });

    // Keep only recent messages to avoid context overflow
    if (this.state.messages.length > this.maxMessages) {
      this.state.messages = this.state.messages.slice(-this.maxMessages);
    }
  }

  setOverstockResults(results: OverstockProduct[]): void {
    this.state.lastOverstockResults = results;
    this.state.currentTopic = 'overstock';
  }

  getOverstockResults(): OverstockProduct[] | undefined {
    return this.state.lastOverstockResults;
  }

  setUnderperformingResults(results: UnderperformingProduct[]): void {
    this.state.lastUnderperformingResults = results;
    this.state.currentTopic = 'underperforming';
  }

  getUnderperformingResults(): UnderperformingProduct[] | undefined {
    return this.state.lastUnderperformingResults;
  }

  setSolutions(solutions: BusinessSolution[]): void {
    this.state.lastSolutions = solutions;
    this.state.currentTopic = 'solutions';
  }

  getSolutions(): BusinessSolution[] | undefined {
    return this.state.lastSolutions;
  }

  getCurrentTopic(): 'overstock' | 'underperforming' | 'solutions' | null {
    return this.state.currentTopic || null;
  }

  getConversationHistory(): ConversationMessage[] {
    return this.state.messages;
  }

  getRecentContext(messageCount: number = 5): string {
    const recentMessages = this.state.messages.slice(-messageCount);
    return recentMessages
      .map((msg) => `${msg.role}: ${msg.content}`)
      .join('\n');
  }

  clearContext(): void {
    this.state = {
      messages: [],
      currentTopic: null,
    };
  }

  getState(): ConversationState {
    return { ...this.state };
  }
}

// Global context manager instance
let contextManager: ConversationContextManager | null = null;

export function getContextManager(): ConversationContextManager {
  if (!contextManager) {
    contextManager = new ConversationContextManager();
  }
  return contextManager;
}

export function resetContextManager(): void {
  contextManager = new ConversationContextManager();
}
