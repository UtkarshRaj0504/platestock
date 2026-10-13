import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { inventoryService } from '../../services/inventoryService';
import { Ingredient, IngredientCategory, IngredientCreate } from '../../types';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import {
  Package,
  Search,
  Plus,
  AlertTriangle,
  ShieldCheck,
  ChevronRight,
  Filter
} from 'lucide-react';

export const InventoryList: React.FC = () => {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const navigate = useNavigate();

  // New ingredient form state
  const [newIngredient, setNewIngredient] = useState<IngredientCreate>({
    name: '',
    category: IngredientCategory.PRODUCE,
    unit: 'kg',
    min_stock: 10,
    safety_stock: 5,
    cost_reference: 2.0,
    active: true
  });

  const loadIngredients = () => {
    setLoading(true);
    inventoryService.getIngredients()
      .then(setIngredients)
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadIngredients();
  }, []);

  const handleCreateIngredient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await inventoryService.createIngredient(newIngredient);
      setShowAddModal(false);
      setNewIngredient({
        name: '',
        category: IngredientCategory.PRODUCE,
        unit: 'kg',
        min_stock: 10,
        safety_stock: 5,
        cost_reference: 2.0,
        active: true
      });
      loadIngredients();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to create ingredient');
    }
  };

  const filteredIngredients = ingredients.filter((i) => {
    const matchesSearch = i.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || i.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
            <Package className="text-indigo-600" size={26} />
            <span>Kitchen Inventory & FEFO Control</span>
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Real-time usable stock quantities, safety stock buffers, and batch management
          </p>
        </div>
        <Button onClick={() => setShowAddModal(true)} className="flex items-center space-x-1.5 shadow-sm">
          <Plus size={16} />
          <span>Add New Ingredient</span>
        </Button>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-96">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <Search size={18} />
          </div>
          <Input
            placeholder="Search ingredients by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <Filter size={16} className="text-gray-400 shrink-0 mr-1" />
          {['all', 'produce', 'dairy', 'pantry', 'meat', 'general'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all cursor-pointer shrink-0 ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-400 font-medium animate-pulse">Loading inventory records...</div>
        ) : filteredIngredients.length === 0 ? (
          <div className="p-12 text-center text-gray-400">No ingredients found matching your search.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50/80 text-gray-500 text-xs uppercase font-semibold border-b border-gray-200">
                <tr>
                  <th className="py-3.5 px-4">Ingredient Name</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Available Stock</th>
                  <th className="py-3.5 px-4">Safety Buffer</th>
                  <th className="py-3.5 px-4">Ref. Cost</th>
                  <th className="py-3.5 px-4">Health Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredIngredients.map((ing) => {
                  const usable = ing.usable_stock ?? 0;
                  const threshold = ing.min_stock || ing.safety_stock;
                  const isLow = usable <= threshold;

                  return (
                    <tr
                      key={ing.id}
                      onClick={() => navigate(`/ingredients/${ing.id}`)}
                      className="hover:bg-indigo-50/40 cursor-pointer transition-colors group"
                    >
                      <td className="py-3.5 px-4 font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">
                        {ing.name}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 uppercase">
                          {ing.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-gray-900 text-base">{usable}</span>{' '}
                        <span className="text-gray-500 text-xs">{ing.unit}</span>
                      </td>
                      <td className="py-3.5 px-4 text-gray-600 text-xs">
                        Min: {ing.min_stock} {ing.unit} • Safety: {ing.safety_stock} {ing.unit}
                      </td>
                      <td className="py-3.5 px-4 text-gray-900 font-medium">
                        ₹{ing.cost_reference.toFixed(2)}<span className="text-xs text-gray-400">/{ing.unit}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        {isLow ? (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                            <AlertTriangle size={12} />
                            <span>Low Stock</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                            <ShieldCheck size={12} />
                            <span>Healthy</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span className="inline-flex items-center space-x-1 text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform">
                          <span>Details</span>
                          <ChevronRight size={14} />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Ingredient Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-1">Add New Master Ingredient</h2>
            <p className="text-xs text-gray-500 mb-4">Register an ingredient for recipe linking and FEFO tracking.</p>

            <form onSubmit={handleCreateIngredient} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Ingredient Name
                </label>
                <Input
                  className="w-full"
                  required
                  placeholder="e.g. Yellow Moong Dal"
                  value={newIngredient.name}
                  onChange={(e) => setNewIngredient({ ...newIngredient, name: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-900"
                    value={newIngredient.category}
                    onChange={(e) => setNewIngredient({ ...newIngredient, category: e.target.value as IngredientCategory })}
                  >
                    <option value={IngredientCategory.PRODUCE}>Produce</option>
                    <option value={IngredientCategory.DAIRY}>Dairy</option>
                    <option value={IngredientCategory.PANTRY}>Pantry</option>
                    <option value={IngredientCategory.MEAT}>Meat</option>
                    <option value={IngredientCategory.GENERAL}>General</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Base Unit
                  </label>
                  <select
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-900"
                    value={newIngredient.unit}
                    onChange={(e) => setNewIngredient({ ...newIngredient, unit: e.target.value })}
                  >
                    <option value="kg">kg (Kilograms)</option>
                    <option value="L">L (Litres)</option>
                    <option value="g">g (Grams)</option>
                    <option value="pcs">pcs (Pieces)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Min Stock
                  </label>
                  <Input
                    className="w-full"
                    type="number"
                    step="0.1"
                    value={newIngredient.min_stock}
                    onChange={(e) => setNewIngredient({ ...newIngredient, min_stock: parseFloat(e.target.value || '0') })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Safety Stock
                  </label>
                  <Input
                    className="w-full"
                    type="number"
                    step="0.1"
                    value={newIngredient.safety_stock}
                    onChange={(e) => setNewIngredient({ ...newIngredient, safety_stock: parseFloat(e.target.value || '0') })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Ref Cost (₹)
                  </label>
                  <Input

                    className="w-full"
                    type="number"
                    step="0.01"
                    value={newIngredient.cost_reference}
                    onChange={(e) => setNewIngredient({ ...newIngredient, cost_reference: parseFloat(e.target.value || '0') })}
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <Button type="submit">Create Ingredient</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
