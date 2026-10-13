import React, { useEffect, useState } from 'react';
import { reorderService, ReorderItem } from '../../services/reorderService';
import { ShoppingCart, CheckCircle2, PackageCheck } from 'lucide-react';


import { Button } from '../../components/ui/Button';

export const ReorderPage: React.FC = () => {
  const [recommendations, setRecommendations] = useState<ReorderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await reorderService.getRecommendations();
      setRecommendations(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprovePO = async () => {
    if (recommendations.length === 0) return;
    setOrdering(true);
    try {
      const res = await reorderService.createPurchaseOrder(recommendations, 'Automated hostel procurement order');
      setOrderSuccess(res.message);
      alert(`Purchase Order ${res.po_number} successfully placed for ₹${res.total_amount}!`);
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to place purchase order');
    } finally {
      setOrdering(false);
    }
  };

  const totalCost = recommendations.reduce((sum, r) => sum + r.estimated_cost, 0);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
            <ShoppingCart className="text-indigo-600" size={26} />
            <span>Deterministic Reorder & Procurement Engine</span>
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Transparent reorder calculations based on planned meal demand, lead times, and safety stock buffers
          </p>
        </div>
        {recommendations.length > 0 && (
          <Button
            onClick={handleApprovePO}
            disabled={ordering}
            className="flex items-center space-x-1.5 shadow-sm bg-indigo-600 hover:bg-indigo-700"
          >
            <PackageCheck size={16} />
            <span>{ordering ? 'Placing Order...' : `Approve PO (₹${totalCost.toFixed(2)})`}</span>
          </Button>
        )}
      </div>


      {orderSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center space-x-2 text-sm font-semibold">
          <CheckCircle2 size={18} className="text-emerald-600" />
          <span>{orderSuccess}</span>
        </div>
      )}

      {/* Summary Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Items Requiring Reorder</span>
          <div className="text-3xl font-black text-gray-900 mt-1">{recommendations.length}</div>
          <p className="text-xs text-amber-600 font-medium mt-1">Breached safety buffers or future meal demand</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Estimated Procurement Cost</span>
          <div className="text-3xl font-black text-indigo-600 mt-1">₹{totalCost.toFixed(2)}</div>
          <p className="text-xs text-gray-500 mt-1">Based on preferred supplier reference costs</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Average Supplier Lead Time</span>
          <div className="text-3xl font-black text-slate-800 mt-1">2 Days</div>
          <p className="text-xs text-gray-500 mt-1">Campus food wholesale contractor</p>
        </div>
      </div>

      {/* Reorder Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-gray-50/70 border-b border-gray-200 flex justify-between items-center">
          <div>
            <h2 className="text-base font-bold text-gray-900">Recommended Purchase Orders</h2>
            <p className="text-xs text-gray-500">Formula: Suggested Qty = max(0, Planned Demand + Safety Stock − Usable Stock)</p>
          </div>
          <span className="text-xs text-gray-500 font-semibold">{recommendations.length} ingredients</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Ingredient</th>
                <th className="py-3 px-4">Usable Stock</th>
                <th className="py-3 px-4">Safety Buffer</th>
                <th className="py-3 px-4">Planned Demand</th>
                <th className="py-3 px-4">Suggested Order</th>
                <th className="py-3 px-4">Est. Cost</th>
                <th className="py-3 px-4">Urgency</th>
                <th className="py-3 px-4">Calculated Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={8} className="py-8 text-center text-gray-400">Loading recommendations...</td></tr>
              ) : recommendations.length === 0 ? (
                <tr><td colSpan={8} className="py-8 text-center text-gray-400">All inventory levels are optimal. No reorders needed!</td></tr>
              ) : (
                recommendations.map((r) => {
                  const isCrit = r.urgency === 'CRITICAL';
                  const isHigh = r.urgency === 'HIGH';

                  return (
                    <tr key={r.ingredient_id} className={`hover:bg-gray-50/80 transition-colors ${isCrit ? 'bg-rose-50/20' : ''}`}>
                      <td className="py-3.5 px-4 font-bold text-gray-900">{r.ingredient_name}</td>
                      <td className="py-3.5 px-4 font-mono font-medium text-gray-900">{r.usable_stock} {r.unit}</td>
                      <td className="py-3.5 px-4 font-mono text-gray-600">{r.safety_stock} {r.unit}</td>
                      <td className="py-3.5 px-4 font-mono text-gray-600">{r.planned_demand} {r.unit}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-indigo-700">{r.suggested_qty} {r.unit}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-gray-900">₹{r.estimated_cost.toFixed(2)}</td>
                      <td className="py-3.5 px-4">

                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-bold uppercase ${
                          isCrit ? 'bg-red-100 text-red-800' :
                          isHigh ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {r.urgency}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-gray-600 font-medium">
                        {r.reason}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
