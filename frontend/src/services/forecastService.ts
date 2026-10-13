import client from '../api/client';
import { ForecastRecord } from '../types';

export interface ForecastAnalytics {
  mae: number;
  wape: string;
  baseline_comparison: string;
  model_architecture: string;
  forecasts: Array<{
    id: number;
    ingredient_id: number;
    ingredient_name: string;
    target_date: string;
    predicted_qty: number;
    model_used: string;
  }>;
}

export const forecastService = {
  getForecasts: async (): Promise<ForecastRecord[]> => {
    const response = await client.get<ForecastRecord[]>('/forecasts/');
    return response.data;
  },
  getAnalytics: async (): Promise<ForecastAnalytics> => {
    const response = await client.get<ForecastAnalytics>('/forecasts/analytics');
    return response.data;
  },
  triggerGeneration: async (): Promise<{ success: boolean; message: string; count: number }> => {
    const response = await client.post<{ success: boolean; message: string; count: number }>('/forecasts/generate');
    return response.data;
  }
};
