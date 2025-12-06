// Data models for the Supermarket Business Intelligence Agent

export interface Product {
  id: string;
  name: string;
  category: string;
  sku: string;
  description?: string;
  unitPrice: number;
  supplierId?: string;
}

export interface InventoryBatch {
  id: string;
  productId: string;
  batchNumber: string;
  lotNumber?: string;
  quantityOnHand: number;
  quantityReserved: number;
  quantityAvailable: number;
  reorderLevel: number;
  reorderQuantity: number;
  warehouseLocation?: string;
  expirationDate?: string;
  receivedDate: string;
  status: 'active' | 'discontinued' | 'damaged' | 'expired';
}

export interface OverstockProduct {
  productId: string;
  productName: string;
  totalInventory: number;
  batches: InventoryBatch[];
  averageMonthlySales: number;
  overstockPercentage: number;
  category: string;
}

export interface UnderperformingProduct {
  productId: string;
  productName: string;
  totalSalesVolume: number;
  salesTrend: 'increasing' | 'decreasing' | 'stable';
  performanceScore: number; // 0-100
  category: string;
  periodAnalyzed: {
    startDate: string;
    endDate: string;
  };
}

export interface BusinessSolution {
  productId: string;
  productName: string;
  strategy: string;
  expectedImpact: string;
  implementationSteps: string[];
  estimatedTimeframe: string;
  riskLevel: 'low' | 'medium' | 'high';
}

export interface InventoryMovement {
  id: string;
  inventoryId: string;
  productId: string;
  movementType: 'in' | 'out' | 'adjustment' | 'damage' | 'expiration';
  quantityChange: number;
  reason: string;
  referenceId?: string;
  referenceType?: string;
  createdBy?: string;
  createdAt: string;
}

export interface SupabaseConfig {
  url: string;
  key: string;
}
