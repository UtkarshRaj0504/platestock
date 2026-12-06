import React, { useEffect, useState } from 'react';
import { recipeService, MealRequirements } from '../../services/recipeService';
import { Recipe, MealSchedule, MealScheduleCreate } from '../../types';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import {
  CalendarDays,
  Plus,
  Users,
  CheckCircle2,
  AlertTriangle,
  Eye,
  UtensilsCrossed
} from 'lucide-react';

export const MealScheduling: React.FC = () => {
  const [meals, setMeals] = useState<MealSchedule[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [activeRequirements, setActiveRequirements] = useState<MealRequirements | null>(null);
  const [servingLoading, setServingLoading] = useState(false);

  // New Meal state
  const [newMeal, setNewMeal] = useState<{
    recipe_id: number;
    meal_date: string;
    meal_type: string;
    expected_diners: number;
  }>({
    recipe_id: 1,
    meal_date: new Date().toISOString().split('T')[0],
    meal_type: 'lunch',
    expected_diners: 150
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [mList, rList] = await Promise.all([
        recipeService.getMeals(),
        recipeService.getRecipes()
      ]);
      setMeals(mList);
      setRecipes(rList);
      if (rList.length > 0) {
        setNewMeal((prev) => ({ ...prev, recipe_id: rList[0].id }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: MealScheduleCreate = {
        recipe_id: newMeal.recipe_id,
        meal_date: `${newMeal.meal_date}T12:00:00`,
        meal_type: newMeal.meal_type,
        expected_diners: newMeal.expected_diners
      };
      await recipeService.createMeal(payload);
      setShowScheduleModal(false);
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to schedule meal');
    }
  };

  const handleViewRequirements = async (mealId: number) => {
    try {
      const data = await recipeService.getMealRequirements(mealId);
      setActiveRequirements(data);
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Could not fetch requirements for meal');
    }
  };

  const handleServeMeal = async (mealId: number) => {
    if (!window.confirm('Mark this meal as served? Required stock will be deducted from inventory via FEFO.')) return;
    setServingLoading(true);
    try {
      const res = await recipeService.serveMeal(mealId);
      alert(res.message);
      setActiveRequirements(null);
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to serve meal');
    } finally {
      setServingLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
            <CalendarDays className="text-indigo-600" size={26} />
            <span>Meal Scheduling & Ingredient Scaling</span>
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Plan institutional breakfast, lunch, and dinner with automatic diner-scaled ingredient demand
          </p>
        </div>
        <Button onClick={() => setShowScheduleModal(true)} className="flex items-center space-x-1.5 shadow-sm">
          <Plus size={16} />
          <span>Schedule New Meal</span>
        </Button>
      </div>

      {/* Main Meals Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-400 font-medium animate-pulse">Loading meal schedule...</div>
        ) : meals.length === 0 ? (
          <div className="p-12 text-center text-gray-400">No meals scheduled. Plan one using the button above!</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50/80 text-gray-500 text-xs uppercase font-semibold border-b border-gray-200">
                <tr>
                  <th className="py-3.5 px-4">Scheduled Date</th>
                  <th className="py-3.5 px-4">Meal Shift</th>
                  <th className="py-3.5 px-4">Recipe Menu</th>
                  <th className="py-3.5 px-4">Expected Diners</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {meals.map((meal) => {
                  const recipe = recipes.find((r) => r.id === meal.recipe_id);
                  const isPrepared = (meal as any).status === 'prepared';
                  const dateStr = (meal as any).meal_date || meal.scheduled_date;

                  return (
                    <tr key={meal.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-gray-900">
                        {new Date(dateStr).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="capitalize font-semibold text-xs px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
                          {(meal as any).meal_type || 'Lunch'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-gray-900">
                        {recipe?.name || `Recipe #${meal.recipe_id}`}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-1.5 text-gray-700 font-medium">
                          <Users size={15} className="text-gray-400" />
                          <span>{(meal as any).expected_diners || meal.servings} portions</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold uppercase ${
                          isPrepared ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {(meal as any).status || 'Planned'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button
                          onClick={() => handleViewRequirements(meal.id)}
                          className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer inline-flex items-center space-x-1"
                        >
                          <Eye size={13} />
                          <span>Check Stock</span>
                        </button>
                        {!isPrepared && (
                          <button
                            onClick={() => handleServeMeal(meal.id)}
                            disabled={servingLoading}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer inline-flex items-center space-x-1"
                          >
                            <CheckCircle2 size={13} />
                            <span>Serve (FEFO)</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Ingredient Scaling Requirements Drawer / Modal */}
      {activeRequirements && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-6 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900 flex items-center space-x-2">
                  <UtensilsCrossed size={18} className="text-indigo-600" />
                  <span>{activeRequirements.recipe_name}</span>
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Demand requirements scaled for {activeRequirements.expected_diners} diners
                </p>
              </div>
              <button
                onClick={() => setActiveRequirements(null)}
                className="text-gray-400 hover:text-gray-600 text-sm font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="border border-gray-200 rounded-xl overflow-hidden mb-6">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-200 uppercase">
                  <tr>
                    <th className="py-2.5 px-3">Ingredient</th>
                    <th className="py-2.5 px-3">Required Qty</th>
                    <th className="py-2.5 px-3">Usable Stock</th>
                    <th className="py-2.5 px-3">Shortage</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {activeRequirements.items.map((item, idx) => {
                    const hasShortage = item.shortage > 0;
                    return (
                      <tr key={idx} className={hasShortage ? 'bg-red-50/50' : ''}>
                        <td className="py-2.5 px-3 font-semibold text-gray-900">{item.ingredient_name}</td>
                        <td className="py-2.5 px-3 font-mono font-medium">{item.required_qty} {item.unit}</td>
                        <td className="py-2.5 px-3 font-mono text-gray-600">{item.usable_stock} {item.unit}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-red-600">
                          {hasShortage ? `${item.shortage} ${item.unit}` : '0'}
                        </td>
                        <td className="py-2.5 px-3">
                          {hasShortage ? (
                            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700">
                              <AlertTriangle size={10} />
                              <span>Shortage</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700">
                              <CheckCircle2 size={10} />
                              <span>Ready</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-gray-100">
              <span className="text-xs text-gray-500">
                FEFO consumption ensures earliest expiring batches are utilized first.
              </span>
              <div className="space-x-2">
                <button
                  onClick={() => setActiveRequirements(null)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
                >
                  Close
                </button>
                <Button
                  onClick={() => handleServeMeal(activeRequirements.meal_id)}
                  disabled={servingLoading}
                  className="bg-emerald-600 hover:bg-emerald-700 text-xs"
                >
                  Confirm & Serve Meal
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Meal Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-1">Schedule Institutional Meal</h2>
            <p className="text-xs text-gray-500 mb-4">Calculate ingredient demand and reserve pantry stock.</p>

            <form onSubmit={handleCreateMeal} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Select Recipe
                </label>
                <select
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-900 font-medium"
                  value={newMeal.recipe_id}
                  onChange={(e) => setNewMeal({ ...newMeal, recipe_id: parseInt(e.target.value) })}
                >
                  {recipes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Meal Date
                  </label>
                  <Input
                    className="w-full"
                    type="date"
                    required
                    value={newMeal.meal_date}
                    onChange={(e) => setNewMeal({ ...newMeal, meal_date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Meal Shift
                  </label>
                  <select
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-900 capitalize font-medium"
                    value={newMeal.meal_type}
                    onChange={(e) => setNewMeal({ ...newMeal, meal_type: e.target.value })}
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="snack">Evening Snack</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Expected Diner Count
                </label>
                <Input
                  className="w-full"
                  type="number"
                  min="1"
                  required
                  placeholder="e.g. 150"
                  value={newMeal.expected_diners}
                  onChange={(e) => setNewMeal({ ...newMeal, expected_diners: parseInt(e.target.value || '1') })}
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <Button type="submit">Schedule Meal</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
