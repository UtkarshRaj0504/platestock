import React, { useState } from 'react';
import { optimizationService, OptimizationResult, OptimizationCandidate } from '../../services/optimizationService';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import {
  ChefHat,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingDown
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const SmartMenuOptimizer: React.FC = () => {
  const [mealDate, setMealDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [mealType, setMealType] = useState<string>('lunch');
  const [diners, setDiners] = useState<number>(160);
  const [budgetPerServing, setBudgetPerServing] = useState<number>(3.5);
  const [dietaryFilter, setDietaryFilter] = useState<string>('all');

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<OptimizationResult | null>(null);
  const [schedulingId, setSchedulingId] = useState<number | null>(null);
  const navigate = useNavigate();

  const handleRunOptimization = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await optimizationService.runOptimization({
        meal_date: mealDate,
        meal_type: mealType,
        diners,
        max_budget_per_serving: budgetPerServing,
        dietary_filter: dietaryFilter
      });
      setResults(data);
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to run menu optimization');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveCandidate = async (candidate: OptimizationCandidate) => {
    setSchedulingId(candidate.recipe_id);
    try {
      const res = await optimizationService.scheduleCandidate({
        recipe_id: candidate.recipe_id,
        meal_date: mealDate,
        meal_type: mealType,
        expected_diners: diners
      });
      alert(res.message);
      navigate('/scheduling');
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to schedule optimized menu');
    } finally {
      setSchedulingId(null);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
          <ChefHat className="text-indigo-600" size={26} />
          <span>Smart Menu & Expiry Risk Optimizer</span>
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Deterministic constraint-based optimizer matching upcoming menus to expiring pantry stock, budgets, and diner counts
        </p>
      </div>

      {/* Inputs Form */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <form onSubmit={handleRunOptimization} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
              Target Meal Date
            </label>
            <Input
              type="date"
              className="w-full"
              value={mealDate}
              onChange={(e) => setMealDate(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
              Meal Shift
            </label>
            <select
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-900 capitalize font-medium"
              value={mealType}
              onChange={(e) => setMealType(e.target.value)}
            >
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
              Expected Diners
            </label>
            <Input
              type="number"
              min="10"
              className="w-full"
              value={diners}
              onChange={(e) => setDiners(parseInt(e.target.value || '10'))}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
              Target Budget / Portion (₹)
            </label>
            <Input

              type="number"
              step="0.1"
              min="0.5"
              className="w-full"
              value={budgetPerServing}
              onChange={(e) => setBudgetPerServing(parseFloat(e.target.value || '1'))}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
              Dietary Filter
            </label>
            <select
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-900 capitalize font-medium"
              value={dietaryFilter}
              onChange={(e) => setDietaryFilter(e.target.value)}
            >
              <option value="all">All Diets</option>
              <option value="vegetarian">Vegetarian</option>
              <option value="vegan">Vegan</option>
            </select>
          </div>

          <div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 shadow-sm flex items-center justify-center space-x-1.5"
            >
              <Sparkles size={16} />
              <span>{loading ? 'Evaluating...' : 'Generate Menus'}</span>
            </Button>
          </div>

        </form>
      </div>

      {/* Results Section */}
      {results && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-900 flex items-center space-x-2">
              <span>Candidate Menus Ranked by AI Score</span>
              <span className="text-xs bg-indigo-50 text-indigo-700 font-semibold px-2.5 py-0.5 rounded-full">
                {results.candidates.length} evaluated
              </span>
            </h2>
            <div className="text-xs text-gray-500">
              Scoring weights: 40% Expiry Utilization • 35% Stock Availability • 25% Budget
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {results.candidates.map((c, idx) => {
              const isFirst = idx === 0;

              return (
                <div
                  key={c.recipe_id}
                  className={`bg-white rounded-2xl border ${
                    isFirst ? 'border-indigo-400 ring-2 ring-indigo-500/20' : 'border-gray-200'
                  } shadow-sm p-6 flex flex-col justify-between`}
                >
                  <div>
                    {/* Top Row: Title & Score Badge */}
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        {isFirst && (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 uppercase tracking-wide mb-1">
                            <Sparkles size={10} />
                            <span>Top Recommendation</span>
                          </span>
                        )}
                        <h3 className="text-lg font-bold text-gray-900">{c.recipe_name}</h3>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-black text-indigo-600 font-mono">
                          {c.score}<span className="text-xs text-gray-400 font-normal">/100</span>
                        </div>
                        <span className="text-[10px] text-gray-400 uppercase font-semibold">Objective Score</span>
                      </div>
                    </div>

                    {/* Cost & Stock Badges */}
                    <div className="grid grid-cols-2 gap-3 p-3 bg-gray-50 rounded-xl mb-4 text-xs">
                      <div>
                        <span className="text-gray-500 block">Est. Cost / Diner</span>
                        <span className="font-bold text-gray-900 text-sm">₹{c.cost_per_serving.toFixed(2)}</span>
                        <span className="text-[10px] text-gray-400 block mt-0.5">Total: ₹{c.total_estimated_cost.toFixed(2)}</span>
                      </div>

                      <div>
                        <span className="text-gray-500 block">Inventory Status</span>
                        {c.feasibility === 'FEASIBLE_IN_STOCK' ? (
                          <span className="font-bold text-emerald-700 flex items-center space-x-1 mt-0.5">
                            <CheckCircle2 size={13} />
                            <span>100% In Stock</span>
                          </span>
                        ) : (
                          <span className="font-bold text-amber-700 flex items-center space-x-1 mt-0.5">
                            <AlertTriangle size={13} />
                            <span>Needs Reorder</span>
                          </span>
                        )}
                        <span className="text-[10px] text-gray-400 block mt-0.5">{c.budget_status}</span>
                      </div>
                    </div>

                    {/* Expiring Ingredients Utilized */}
                    {c.expiring_ingredients_used.length > 0 ? (
                      <div className="mb-4 p-2.5 rounded-xl bg-rose-50 border border-rose-100 flex items-start space-x-2 text-xs text-rose-800">
                        <TrendingDown size={16} className="text-rose-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold">Prevents Food Spoilage: </span>
                          <span>Consumes near-expiry <strong>{c.expiring_ingredients_used.join(', ')}</strong></span>
                        </div>
                      </div>
                    ) : (
                      <div className="mb-4 text-xs text-gray-400">
                        Uses standard pantry staple ingredients.
                      </div>
                    )}

                    {/* Shortages breakdown if any */}
                    {c.shortages.length > 0 && (
                      <div className="mb-4 p-2.5 rounded-xl bg-amber-50 border border-amber-100 text-xs text-amber-900">
                        <span className="font-bold">Required Procurement: </span>
                        {c.shortages.map((s) => `${s.ingredient} (${s.shortage} ${s.unit})`).join(', ')}
                      </div>
                    )}

                    <p className="text-xs text-gray-500 italic mb-4">
                      &quot;{c.recommendation_reason}&quot;
                    </p>
                  </div>

                  <button
                    onClick={() => handleApproveCandidate(c)}
                    disabled={schedulingId === c.recipe_id}
                    className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold rounded-xl text-xs flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-sm"
                  >
                    <span>{schedulingId === c.recipe_id ? 'Approving...' : 'Approve & Schedule Menu'}</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
