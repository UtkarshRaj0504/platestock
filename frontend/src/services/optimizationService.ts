import client from '../api/client';

export interface OptimizationCandidate {
  recipe_id: number;
  recipe_name: string;
  dietary_tags?: string;
  score: number;
  cost_per_serving: number;
  total_estimated_cost: number;
  budget_status: string;
  feasibility: string;
  expiring_ingredients_used: string[];
  shortages: Array<{
    ingredient: string;
    needed: number;
    available: number;
    shortage: number;
    unit: string;
  }>;
  recommendation_reason: string;
}

export interface OptimizationResult {
  meal_date: string;
  meal_type: string;
  diners: number;
  max_budget_per_serving: number;

  dietary_filter: string;
  total_candidates_evaluated: number;
  candidates: OptimizationCandidate[];
}

export const optimizationService = {
  runOptimization: async (params: {
    meal_date: string;
    meal_type: string;
    diners: number;
    max_budget_per_serving: number;
    dietary_filter: string;
  }): Promise<OptimizationResult> => {
    const response = await client.post<OptimizationResult>('/optimization/run', params);
    return response.data;
  },
  scheduleCandidate: async (params: {
    recipe_id: number;
    meal_date: string;
    meal_type: string;
    expected_diners: number;
  }): Promise<{ success: boolean; meal_id: number; message: string }> => {
    const response = await client.post('/optimization/schedule-candidate', params);
    return response.data;
  }
};
