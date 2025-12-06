# Design Document: Supermarket Business Intelligence Agent

## Overview

The Supermarket Business Intelligence Agent is a voice-enabled AI assistant built on the LiveKit Agents framework that helps supermarket owners make data-driven business decisions. The agent connects to a Supabase database via the Supabase MCP server to analyze inventory and sales data, providing insights on product overstocking, underperforming items, and actionable business solutions.

The agent uses a tool-based architecture where the LLM can invoke specialized functions to query the database, analyze data, and generate recommendations. This design ensures the agent can handle complex business logic while maintaining a natural conversational interface.

## Architecture

The agent follows a modular architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                    Voice Input/Output                        │
│              (LiveKit STT/TTS Pipeline)                      │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│                    LLM (Language Model)                      │
│              (OpenAI or compatible provider)                 │
└────────────────────────┬────────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
┌───────▼──────┐ ┌──────▼──────┐ ┌──────▼──────┐
│ Overstock    │ │ Underperform│ │  Solutions  │
│ Analysis     │ │ Analysis    │ │  Generator  │
│ Tool         │ │ Tool        │ │  Tool       │
└───────┬──────┘ └──────┬──────┘ └──────┬──────┘
        │                │                │
        └────────────────┼────────────────┘
                         │
        ┌────────────────▼────────────────┐
        │   Supabase MCP Server           │
        │   (Database Access Layer)       │
        └────────────────┬────────────────┘
                         │
        ┌────────────────▼────────────────┐
        │   Supabase Database             │
        │   (Products, Inventory, Sales)  │
        └─────────────────────────────────┘
```

## Components and Interfaces

### 1. Agent Class (Assistant)

The main agent class that extends `voice.Agent` from the LiveKit Agents framework.

**Responsibilities:**
- Initialize the agent with system instructions
- Register and manage tool definitions
- Handle conversation context and state
- Coordinate with the LLM for decision-making

**Key Methods:**
- `constructor()`: Initialize agent with instructions and tools
- Tool methods: `getOverstockProducts()`, `getUnderperformingProducts()`, `generateSolutions()`

### 2. Database Query Tools

Three specialized tools that the LLM can invoke:

#### Tool 1: Get Overstock Products
- **Purpose**: Identify products with excess inventory
- **Parameters**: 
  - `threshold_multiplier` (optional): Multiplier for average monthly sales (default: 2.0)
- **Returns**: Array of products with name, current inventory, average monthly sales, and overstock percentage
- **Database Query**: Joins products, inventory, and sales tables to calculate metrics

#### Tool 2: Get Underperforming Products
- **Purpose**: Identify products with low sales performance
- **Parameters**:
  - `start_date` (optional): Beginning of analysis period (default: 30 days ago)
  - `end_date` (optional): End of analysis period (default: today)
  - `sales_threshold` (optional): Minimum sales volume threshold (default: calculated from average)
- **Returns**: Array of products with name, total sales volume, sales trend, and performance score
- **Database Query**: Aggregates sales data for the specified period and calculates trends

#### Tool 3: Generate Solutions
- **Purpose**: Provide actionable recommendations for identified issues
- **Parameters**:
  - `issue_type`: "overstock" or "underperforming"
  - `product_ids`: Array of product IDs to generate solutions for
  - `context`: Additional context about the products (optional)
- **Returns**: Array of recommendations with strategy, expected impact, and implementation steps
- **Logic**: Uses LLM reasoning to generate contextual recommendations based on product data

### 3. Supabase Integration

The agent connects to Supabase using the Supabase MCP server for secure database access.

**Database Schema (Expected):**
```
products
├── id (primary key)
├── name
├── category
├── current_price
└── supplier_id

inventory
├── id (primary key)
├── product_id (foreign key)
├── quantity_on_hand
├── reorder_level
└── last_updated

sales
├── id (primary key)
├── product_id (foreign key)
├── quantity_sold
├── sale_date
└── revenue
```

**Connection Details:**
- Uses environment variables: `SUPABASE_URL`, `SUPABASE_KEY`
- Authenticates via Supabase MCP server
- Implements error handling for connection failures

## Data Models

### OverstockProduct
```typescript
{
  productId: string;
  productName: string;
  currentInventory: number;
  averageMonthlySales: number;
  overstockPercentage: number;
  category: string;
}
```

### UnderperformingProduct
```typescript
{
  productId: string;
  productName: string;
  totalSalesVolume: number;
  salesTrend: "increasing" | "decreasing" | "stable";
  performanceScore: number; // 0-100
  category: string;
  periodAnalyzed: {
    startDate: string;
    endDate: string;
  };
}
```

### BusinessSolution
```typescript
{
  productId: string;
  productName: string;
  strategy: string;
  expectedImpact: string;
  implementationSteps: string[];
  estimatedTimeframe: string;
  riskLevel: "low" | "medium" | "high";
}
```

## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property 1: Overstock Threshold Consistency
*For any* product in the database, if its current inventory exceeds the threshold (2x average monthly sales), it should be included in the overstock results, and if it does not exceed the threshold, it should not be included.

**Validates: Requirements 1.1, 1.2**

### Property 2: Underperforming Sales Accuracy
*For any* date range and sales threshold, all returned underperforming products should have total sales volume below the specified threshold for that period, and all products with sales below the threshold should be included in results.

**Validates: Requirements 2.1, 2.2**

### Property 3: Date Range Defaults
*For any* request for underperforming products without an explicit date range, the system should default to analyzing the last 30 days from the current date.

**Validates: Requirements 2.3**

### Property 4: Solution Recommendations Completeness
*For any* set of products identified as overstock or underperforming, the system should generate at least two distinct, actionable recommendations per product with clear reasoning.

**Validates: Requirements 3.1, 3.2, 3.4**

### Property 5: Database Error Handling
*For any* database query failure, the system should catch the error, log it appropriately, and return a user-friendly error message without crashing the agent.

**Validates: Requirements 1.4, 4.3**

### Property 6: Authentication Validation
*For any* agent initialization, the system should authenticate with Supabase using credentials from environment variables before allowing any database operations.

**Validates: Requirements 4.1, 4.2**

### Property 7: Voice Response Clarity
*For any* agent response, the output should be concise, free of complex formatting or symbols, and suitable for text-to-speech conversion.

**Validates: Requirements 5.2**

### Property 8: Request Processing Latency
*For any* database query request, the system should return results within 5 seconds for typical queries (under 1000 products).

**Validates: Requirements 5.4**

## Error Handling

The agent implements comprehensive error handling at multiple levels:

### Database Connection Errors
- **Scenario**: Supabase connection fails during initialization
- **Handling**: Log error, prevent agent from starting, return clear error message to user
- **Recovery**: User can retry connection after checking credentials

### Query Execution Errors
- **Scenario**: SQL query fails or returns unexpected data
- **Handling**: Catch exception, log details, return user-friendly message
- **Recovery**: Agent suggests checking data availability or trying again

### Authentication Errors
- **Scenario**: Invalid or expired Supabase credentials
- **Handling**: Prevent database access, log security event
- **Recovery**: User must update environment variables and restart agent

### Tool Execution Errors
- **Scenario**: Tool parameters are invalid or data is missing
- **Handling**: Raise `ToolError` with descriptive message for LLM
- **Recovery**: LLM can reformulate request or ask user for clarification

### Timeout Errors
- **Scenario**: Database query takes longer than expected
- **Handling**: Cancel query, return timeout error message
- **Recovery**: Suggest narrowing search parameters or trying again later

## Testing Strategy

### Unit Testing

Unit tests verify specific examples and edge cases:

1. **Overstock Calculation Tests**
   - Test with products at exactly 2x threshold (boundary)
   - Test with products below and above threshold
   - Test with zero sales history
   - Test with missing inventory data

2. **Date Range Tests**
   - Test default 30-day range calculation
   - Test custom date ranges
   - Test edge cases (same start/end date, future dates)

3. **Solution Generation Tests**
   - Test recommendation generation for various product types
   - Test that at least 2 recommendations are generated
   - Test recommendation clarity and actionability

4. **Error Handling Tests**
   - Test database connection failures
   - Test invalid credentials
   - Test malformed query responses
   - Test timeout scenarios

### Property-Based Testing

Property-based tests verify universal properties across many inputs using a testing framework like `fast-check` (JavaScript) or `hypothesis` (Python).

**Testing Framework**: `fast-check` for Node.js

**Configuration**: Minimum 100 iterations per property test

**Property Tests**:

1. **Property 1: Overstock Threshold Consistency**
   - Generate random products with varying inventory levels
   - Verify all returned products exceed threshold
   - Verify no products below threshold are included
   - **Tag**: `Feature: supermarket-bi-agent, Property 1: Overstock Threshold Consistency`
   - **Validates: Requirements 1.1, 1.2**

2. **Property 2: Underperforming Sales Accuracy**
   - Generate random sales data for various date ranges
   - Verify all returned products are below threshold
   - Verify no products above threshold are included
   - **Tag**: `Feature: supermarket-bi-agent, Property 2: Underperforming Sales Accuracy`
   - **Validates: Requirements 2.1, 2.2**

3. **Property 3: Date Range Defaults**
   - Test requests without explicit date ranges
   - Verify default range is exactly 30 days
   - **Tag**: `Feature: supermarket-bi-agent, Property 3: Date Range Defaults`
   - **Validates: Requirements 2.3**

4. **Property 4: Solution Recommendations Completeness**
   - Generate random product sets
   - Verify at least 2 recommendations per product
   - Verify recommendations are distinct
   - **Tag**: `Feature: supermarket-bi-agent, Property 4: Solution Recommendations Completeness`
   - **Validates: Requirements 3.1, 3.2, 3.4**

5. **Property 5: Database Error Handling**
   - Simulate various database failures
   - Verify errors are caught and logged
   - Verify user-friendly messages are returned
   - **Tag**: `Feature: supermarket-bi-agent, Property 5: Database Error Handling`
   - **Validates: Requirements 1.4, 4.3**

6. **Property 6: Authentication Validation**
   - Test with valid and invalid credentials
   - Verify authentication occurs before queries
   - Verify failed auth prevents database access
   - **Tag**: `Feature: supermarket-bi-agent, Property 6: Authentication Validation`
   - **Validates: Requirements 4.1, 4.2**

7. **Property 7: Voice Response Clarity**
   - Generate various response types
   - Verify no complex formatting or symbols
   - Verify responses are suitable for TTS
   - **Tag**: `Feature: supermarket-bi-agent, Property 7: Voice Response Clarity`
   - **Validates: Requirements 5.2**

8. **Property 8: Request Processing Latency**
   - Measure query execution time
   - Verify responses within 5-second threshold
   - Test with various data volumes
   - **Tag**: `Feature: supermarket-bi-agent, Property 8: Request Processing Latency`
   - **Validates: Requirements 5.4**

### Integration Testing

Integration tests verify the complete flow:

1. **End-to-End Conversation Flow**
   - User asks for overstock products
   - Agent queries database and returns results
   - User asks for solutions
   - Agent generates recommendations

2. **Multi-Turn Conversation**
   - Verify context is maintained across turns
   - Verify follow-up questions work correctly
   - Verify agent can handle clarifications

3. **Error Recovery**
   - Simulate database failure mid-conversation
   - Verify agent recovers gracefully
   - Verify user can retry after error
