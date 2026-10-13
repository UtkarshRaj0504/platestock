import client from '../api/client';
import { Recipe, RecipeCreate, MealSchedule, MealScheduleCreate } from '../types';

export interface MealRequirementItem {
  ingredient_id: number;
  ingredient_name: string;
  required_qty: number;
  unit: string;
  usable_stock: number;
  shortage: number;
}

export interface MealRequirements {
  meal_id: number;
  meal_date: string;
  meal_type: string;
  recipe_name: string;
  expected_diners: number;
  items: MealRequirementItem[];
}

export const recipeService = {
  getRecipes: async (): Promise<Recipe[]> => {
    const response = await client.get<Recipe[]>('/recipes');
    return response.data;
  },
  getRecipe: async (id: number): Promise<Recipe> => {
    const response = await client.get<Recipe>(`/recipes/${id}`);
    return response.data;
  },
  createRecipe: async (data: RecipeCreate): Promise<Recipe> => {
    const response = await client.post<Recipe>('/recipes', data);
    return response.data;
  },
  deleteRecipe: async (id: number): Promise<void> => {
    await client.delete(`/recipes/${id}`);
  },
  getMeals: async (): Promise<MealSchedule[]> => {
    const response = await client.get<MealSchedule[]>('/recipes/meals');
    return response.data;
  },
  createMeal: async (data: MealScheduleCreate): Promise<MealSchedule> => {
    const response = await client.post<MealSchedule>('/recipes/meals', data);
    return response.data;
  },
  getMealRequirements: async (mealId: number): Promise<MealRequirements> => {
    const response = await client.get<MealRequirements>(`/recipes/meals/${mealId}/requirements`);
    return response.data;
  },
  serveMeal: async (mealId: number): Promise<{ success: boolean; message: string }> => {
    const response = await client.post<{ success: boolean; message: string }>(`/recipes/meals/${mealId}/serve`);
    return response.data;
  }
};
