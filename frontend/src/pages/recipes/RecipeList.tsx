import React, { useEffect, useState } from 'react';
import { recipeService } from '../../services/recipeService';
import { inventoryService } from '../../services/inventoryService';
import { Recipe, Ingredient } from '../../types';


import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import {
  UtensilsCrossed,
  Plus,
  Trash2,
  DollarSign,
  Tag,
  Search
} from 'lucide-react';


export const RecipeList: React.FC = () => {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // New Recipe State
  const [newRecipe, setNewRecipe] = useState<{
    name: string;
    description: string;
    serving_basis: number;
    dietary_tags: string;
    ingredients: Array<{ ingredient_id: number; required_qty: number; unit: string }>;
  }>({
    name: '',
    description: '',
    serving_basis: 1,
    dietary_tags: 'Vegetarian',
    ingredients: []
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [rData, iData] = await Promise.all([
        recipeService.getRecipes(),
        inventoryService.getIngredients()
      ]);
      setRecipes(rData);
      setIngredients(iData);
    } catch (err) {
      console.error('Failed to load recipes', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddIngredientRow = () => {
    if (ingredients.length === 0) return;
    setNewRecipe({
      ...newRecipe,
      ingredients: [
        ...newRecipe.ingredients,
        { ingredient_id: ingredients[0].id, required_qty: 0.05, unit: ingredients[0].unit }
      ]
    });
  };

  const handleRemoveIngredientRow = (index: number) => {
    const updated = [...newRecipe.ingredients];
    updated.splice(index, 1);
    setNewRecipe({ ...newRecipe, ingredients: updated });
  };

  const handleCreateRecipe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newRecipe.ingredients.length === 0) {
      alert('Please add at least one ingredient to this recipe.');
      return;
    }
    try {
      await recipeService.createRecipe({
        name: newRecipe.name,
        description: newRecipe.description,
        serving_basis: newRecipe.serving_basis,
        dietary_tags: newRecipe.dietary_tags,
        ingredients: newRecipe.ingredients.map(ing => ({
          ingredient_id: ing.ingredient_id,
          required_qty: ing.required_qty,
          unit: ing.unit,
          quantity: ing.required_qty
        }))
      });
      setShowCreateModal(false);
      setNewRecipe({
        name: '',
        description: '',
        serving_basis: 1,
        dietary_tags: 'Vegetarian',
        ingredients: []
      });
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to create recipe');
    }
  };


  const handleDeleteRecipe = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this recipe?')) return;
    try {
      await recipeService.deleteRecipe(id);
      loadData();
    } catch (err) {
      alert('Failed to delete recipe');
    }
  };

  const filteredRecipes = recipes.filter(
    (r) =>
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r.dietary_tags && r.dietary_tags.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
            <UtensilsCrossed className="text-indigo-600" size={26} />
            <span>Institutional Recipes & Portions</span>
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Formulas, per-serving gram weights, dietary tags, and automated procurement calculations
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="flex items-center space-x-1.5 shadow-sm">
          <Plus size={16} />
          <span>Create New Recipe</span>
        </Button>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <Search size={18} />
          </div>
          <Input
            placeholder="Search recipes or dietary tags (e.g. Vegetarian, High-Protein)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10"
          />
        </div>
        <div className="text-xs text-gray-500 font-medium">
          {filteredRecipes.length} active recipes
        </div>
      </div>

      {/* Recipe Cards Grid */}
      {loading ? (
        <div className="p-12 text-center text-gray-400 font-medium animate-pulse">Loading recipes...</div>
      ) : filteredRecipes.length === 0 ? (
        <div className="p-12 text-center text-gray-400">No recipes found. Create one above!</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredRecipes.map((recipe) => {
            // Calculate approximate per-serving cost
            let estCost = 0.0;
            recipe.ingredients.forEach((ingItem) => {
              const ing = ingredients.find((i) => i.id === ingItem.ingredient_id);
              if (ing) {
                estCost += (ingItem.quantity || (ingItem as any).required_qty || 0) * ing.cost_reference;
              }
            });

            return (
              <div
                key={recipe.id}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <h2 className="text-lg font-bold text-gray-900">{recipe.name}</h2>
                    <button
                      onClick={() => handleDeleteRecipe(recipe.id)}
                      className="text-gray-400 hover:text-red-600 transition-colors cursor-pointer p-1"
                      title="Delete recipe"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <p className="text-xs text-gray-500 mb-4 line-clamp-2">{recipe.description || 'Standard institutional recipe.'}</p>

                  {/* Badges */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {recipe.dietary_tags?.split(',').map((tag) => (
                      <span key={tag} className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                        <Tag size={12} />
                        <span>{tag.trim()}</span>
                      </span>
                    ))}
                    <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                      <DollarSign size={12} />
                      <span>~₹{estCost.toFixed(2)}/serving</span>
                    </span>

                  </div>

                  {/* Ingredients Table */}
                  <div className="border border-gray-100 rounded-xl overflow-hidden bg-gray-50/50">
                    <div className="py-2 px-3 text-[11px] font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100 flex justify-between">
                      <span>Ingredient</span>
                      <span>Per Serving Requirement</span>
                    </div>
                    <div className="divide-y divide-gray-100">
                      {recipe.ingredients.map((ingItem, idx) => {
                        const ing = ingredients.find((i) => i.id === ingItem.ingredient_id);
                        const qty = ingItem.quantity || (ingItem as any).required_qty || 0;
                        const unit = (ingItem as any).unit || ing?.unit || 'kg';

                        return (
                          <div key={idx} className="py-2 px-3 flex justify-between items-center text-xs">
                            <span className="font-medium text-gray-900">{ing?.name || `Ingredient #${ingItem.ingredient_id}`}</span>
                            <span className="font-semibold text-gray-700 font-mono">
                              {qty} {unit}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-gray-100 flex justify-between items-center text-xs text-gray-400">
                  <span>Serving basis: {recipe.serving_basis || 1} diner</span>
                  <span className="text-indigo-600 font-semibold">{recipe.ingredients.length} ingredients</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Recipe Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-gray-900 mb-1">Create Institutional Recipe</h2>
            <p className="text-xs text-gray-500 mb-4">Define ingredient gram weights per 1 standard diner portion.</p>

            <form onSubmit={handleCreateRecipe} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Recipe Name
                </label>
                <Input
                  className="w-full"
                  required
                  placeholder="e.g. Rajma Masala & Steamed Rice"
                  value={newRecipe.name}
                  onChange={(e) => setNewRecipe({ ...newRecipe, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Description / Preparation Notes
                </label>
                <Input
                  className="w-full"
                  placeholder="Traditional red kidney bean stew served with long grain rice."
                  value={newRecipe.description}
                  onChange={(e) => setNewRecipe({ ...newRecipe, description: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Serving Basis (Diners)
                  </label>
                  <Input
                    className="w-full"
                    type="number"
                    min="1"
                    value={newRecipe.serving_basis}
                    onChange={(e) => setNewRecipe({ ...newRecipe, serving_basis: parseInt(e.target.value || '1') })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Dietary Tags (comma-separated)
                  </label>
                  <Input
                    className="w-full"
                    placeholder="Vegetarian, Vegan, Gluten-Free"
                    value={newRecipe.dietary_tags}
                    onChange={(e) => setNewRecipe({ ...newRecipe, dietary_tags: e.target.value })}
                  />
                </div>
              </div>

              {/* Recipe Ingredients Builder */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Ingredients Formula (Per Serving)
                  </label>
                  <button
                    type="button"
                    onClick={handleAddIngredientRow}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1 cursor-pointer"
                  >
                    <Plus size={14} />
                    <span>Add Ingredient</span>
                  </button>
                </div>

                {newRecipe.ingredients.length === 0 ? (
                  <div className="p-4 border border-dashed border-gray-300 rounded-xl text-center text-xs text-gray-400">
                    No ingredients added yet. Click &quot;Add Ingredient&quot; above.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {newRecipe.ingredients.map((item, idx) => (
                      <div key={idx} className="flex items-center space-x-2 bg-gray-50 p-2.5 rounded-xl border border-gray-200">
                        <select
                          className="flex-1 border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs bg-white text-gray-900"
                          value={item.ingredient_id}
                          onChange={(e) => {
                            const selectedId = parseInt(e.target.value);
                            const found = ingredients.find((i) => i.id === selectedId);
                            const updated = [...newRecipe.ingredients];
                            updated[idx].ingredient_id = selectedId;
                            if (found) updated[idx].unit = found.unit;
                            setNewRecipe({ ...newRecipe, ingredients: updated });
                          }}
                        >
                          {ingredients.map((ing) => (
                            <option key={ing.id} value={ing.id}>
                              {ing.name} ({ing.unit})
                            </option>
                          ))}
                        </select>

                        <input
                          type="number"
                          step="0.001"
                          min="0.001"
                          required
                          className="w-24 border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs bg-white text-gray-900 font-mono"
                          value={item.required_qty}
                          onChange={(e) => {
                            const updated = [...newRecipe.ingredients];
                            updated[idx].required_qty = parseFloat(e.target.value || '0');
                            setNewRecipe({ ...newRecipe, ingredients: updated });
                          }}
                        />

                        <span className="text-xs font-semibold text-gray-500 w-8">{item.unit}</span>

                        <button
                          type="button"
                          onClick={() => handleRemoveIngredientRow(idx)}
                          className="text-gray-400 hover:text-red-500 p-1 cursor-pointer"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <Button type="submit">Save Recipe</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
