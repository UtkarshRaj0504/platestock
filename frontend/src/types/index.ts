export enum Role {
  ADMIN = 'admin',
  STAFF = 'staff',
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserCreate {
  name: string;
  email: string;
  password: string;
  role?: Role;
}

export interface UserLogin {
  email: string;
  password: string;
}

export interface Token {
  access_token: string;
  token_type: string;
}

export enum IngredientCategory {
  PRODUCE = 'produce',
  MEAT = 'meat',
  DAIRY = 'dairy',
  PANTRY = 'pantry',
  GENERAL = 'general',
}

export enum BatchStatus {
  AVAILABLE = 'available',
  DEPLETED = 'depleted',
  EXPIRED = 'expired',
}

export interface Ingredient {
  id: number;
  name: string;
  category: IngredientCategory;
  unit: string;
  min_stock: number;
  safety_stock: number;
  cost_reference: number;
  active: boolean;
  usable_stock?: number;
  created_at: string;
  updated_at: string;
}

export interface IngredientCreate {
  name: string;
  category: IngredientCategory;
  unit: string;
  min_stock?: number;
  safety_stock?: number;
  cost_reference?: number;
  active?: boolean;
}

export interface IngredientBatch {
  id: number;
  ingredient_id: number;
  batch_number: string;
  received_qty: number;
  remaining_qty: number;
  receipt_date: string;
  expiry_date?: string;
  unit_cost: number;
  status: BatchStatus;
}

export interface IngredientBatchCreate {
  ingredient_id: number;
  batch_number: string;
  received_qty: number;
  remaining_qty: number;
  receipt_date?: string;
  expiry_date?: string;
  unit_cost: number;
  status?: BatchStatus;
}

export interface RecipeIngredient {
  id?: number;
  ingredient_id: number;
  required_qty: number;
  unit?: string;
  quantity?: number;
}

export interface Recipe {
  id: number;
  name: string;
  description?: string;
  serving_basis?: number;
  dietary_tags?: string;
  ingredients: RecipeIngredient[];
  created_at: string;
  updated_at: string;
}

export interface RecipeCreate {
  name: string;
  description?: string;
  serving_basis?: number;
  dietary_tags?: string;
  ingredients: RecipeIngredient[];
}

export interface MealSchedule {
  id: number;
  recipe_id: number;
  meal_date?: string;
  meal_type?: string;
  expected_diners?: number;
  status?: string;
  scheduled_date?: string;
  servings?: number;
}

export interface MealScheduleCreate {
  recipe_id: number;
  meal_date: string;
  meal_type?: string;
  expected_diners?: number;
  servings?: number;
}

export interface DashboardMetrics {
  totalIngredients: number;
  lowStockIngredients: number;
  totalWasteValue: number;
  activeBatches: number;
}

export interface IngredientHistory {
  id: number;
  ingredient_id: number;
  type: string;
  quantity: number;
  date: string;
  details?: string;
}

export enum WasteReason {
  SPOILED = 'spoiled',
  EXPIRED = 'expired',
  DAMAGED = 'damaged',
  OTHER = 'other',
}

export enum RiskLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

export interface ForecastRecord {
  id: number;
  ingredient_id: number;
  target_date: string;
  predicted_qty: number;
  model_used: string;
  created_at: string;
}

export interface WasteRecord {
  id: number;
  batch_id: number;
  quantity: number;
  reason: WasteReason;
  recorded_at: string;
  notes?: string;
}

export interface WasteRecordCreate {
  batch_id: number;
  quantity: number;
  reason: WasteReason;
  notes?: string;
}

export interface WasteRiskAssessment {
  id: number;
  ingredient_id: number;
  risk_level: RiskLevel;
  assessed_at: string;
  notes?: string;
}

export interface WasteRiskAssessmentCreate {
  ingredient_id: number;
  risk_level: RiskLevel;
  notes?: string;
}
