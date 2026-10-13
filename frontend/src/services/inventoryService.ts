import client from '../api/client';
import { Ingredient, IngredientCreate, IngredientBatch, IngredientBatchCreate, IngredientHistory } from '../types';

export const inventoryService = {
  getIngredients: async (): Promise<Ingredient[]> => {
    const response = await client.get<Ingredient[]>('/ingredients');
    return response.data;
  },
  getIngredient: async (id: number): Promise<Ingredient> => {
    const response = await client.get<Ingredient>(`/ingredients/${id}`);
    return response.data;
  },
  createIngredient: async (data: IngredientCreate): Promise<Ingredient> => {
    const response = await client.post<Ingredient>('/ingredients', data);
    return response.data;
  },
  getBatches: async (ingredientId: number): Promise<IngredientBatch[]> => {
    const response = await client.get<IngredientBatch[]>(`/ingredients/${ingredientId}/batches`);
    return response.data;
  },
  getAllBatches: async (): Promise<IngredientBatch[]> => {
    const response = await client.get<IngredientBatch[]>('/ingredients/batches/all');
    return response.data;
  },
  getExpiringBatches: async (days: number = 7): Promise<IngredientBatch[]> => {
    const response = await client.get<IngredientBatch[]>(`/ingredients/batches/expiring?days=${days}`);
    return response.data;
  },
  createBatch: async (data: IngredientBatchCreate): Promise<IngredientBatch> => {
    const response = await client.post<IngredientBatch>(`/ingredients/${data.ingredient_id}/receipt`, data);
    return response.data;
  },
  receiveStock: async (ingredientId: number, data: Partial<IngredientBatchCreate>): Promise<IngredientBatch> => {
    const response = await client.post<IngredientBatch>(`/ingredients/${ingredientId}/receipt`, data);
    return response.data;
  },
  consumeStock: async (ingredientId: number, quantity: number): Promise<{ message: string }> => {
    const response = await client.post<{ message: string }>(`/ingredients/${ingredientId}/consume`, { quantity });
    return response.data;
  },
  getHistory: async (ingredientId: number): Promise<IngredientHistory[]> => {
    const response = await client.get<IngredientHistory[]>(`/ingredients/${ingredientId}/history`);
    return response.data;
  },
  lookupQr: async (code: string): Promise<any> => {
    const response = await client.get(`/ingredients/qr/${encodeURIComponent(code)}`);
    return response.data;
  }
};
