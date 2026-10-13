import client from '../api/client';

export interface ReorderItem {
  ingredient_id: number;
  ingredient_name: string;
  category: string;
  usable_stock: number;
  safety_stock: number;
  planned_demand: number;
  suggested_qty: number;
  unit: string;
  unit_cost: number;
  estimated_cost: number;
  urgency: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  reason: string;
  lead_time_days: number;
}

export const reorderService = {
  getRecommendations: async (): Promise<ReorderItem[]> => {
    const response = await client.get<ReorderItem[]>('/reorder/');
    return response.data;
  },
  createPurchaseOrder: async (items: ReorderItem[], notes: string = ''): Promise<any> => {
    const response = await client.post('/reorder/create-po', { items, notes });
    return response.data;
  }
};
