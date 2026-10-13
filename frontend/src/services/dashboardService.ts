import client from '../api/client';

export interface DashboardData {
  totalIngredients: number;
  activeBatches: number;
  expiringBatches: number;
  lowStockIngredients: number;
  totalWasteValue: number;
  upcomingMealsCount: number;
  expiringItems: Array<{
    id: number;
    batch_number: string;
    ingredient_id: number;
    ingredient_name: string;
    remaining_qty: number;
    unit: string;
    expiry_date: string;
    days_left: number;
    cost_at_risk: number;
  }>;
  lowStockItems: Array<{
    id: number;
    name: string;
    category: string;
    usable_stock: number;
    min_stock: number;
    safety_stock: number;
    unit: string;
  }>;
  upcomingMeals: Array<{
    id: number;
    recipe_id: number;
    recipe_name: string;
    meal_type: string;
    meal_date: string;
    expected_diners: number;
    status: string;
  }>;
  recentMovements: Array<{
    id: number;
    ingredient_name: string;
    type: string;
    quantity: number;
    unit: string;
    date: string;
    details: string;
  }>;
  consumptionTrends: Array<{
    name: string;
    date: string;
    consumption: number;
  }>;
}

export const dashboardService = {
  getSummaryMetrics: async (): Promise<DashboardData> => {
    const response = await client.get<DashboardData>('/dashboard/summary');
    return response.data;
  }
};
