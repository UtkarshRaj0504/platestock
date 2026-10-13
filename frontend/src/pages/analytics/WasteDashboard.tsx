import React, { useEffect, useState } from 'react';
import { wasteService, WasteSummary, BatchWasteAssessment } from '../../services/wasteService';
import { inventoryService } from '../../services/inventoryService';
import { WasteRecord, WasteReason, IngredientBatch } from '../../types';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import {
  Trash2,
  Plus,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';

import { Link } from 'react-router-dom';

const WasteDashboard: React.FC = () => {
  const [summary, setSummary] = useState<WasteSummary | null>(null);
  const [records, setRecords] = useState<WasteRecord[]>([]);
  const [batches, setBatches] = useState<IngredientBatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [showLogModal, setShowLogModal] = useState(false);

  // Log waste state
  const [newWaste, setNewWaste] = useState<{
    batch_id: number;
    quantity: number;
    reason: WasteReason;
    notes: string;
  }>({
    batch_id: 1,
    quantity: 1.0,
    reason: WasteReason.SPOILED,
    notes: ''
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [sumData, recData, batchData] = await Promise.all([
        wasteService.getWasteSummary(),
        wasteService.getWasteRecords(),
        inventoryService.getAllBatches()
      ]);
      setSummary(sumData);
      setRecords(recData);
      setBatches(batchData);
      if (batchData.length > 0) {
        setNewWaste((prev) => ({ ...prev, batch_id: batchData[0].id }));
      }
    } catch (error) {
      console.error('Failed to fetch waste data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLogWaste = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await wasteService.createWasteRecord(newWaste);
      setShowLogModal(false);
      setNewWaste({
        batch_id: batches[0]?.id || 1,
        quantity: 1.0,
        reason: WasteReason.SPOILED,
        notes: ''
      });
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to log waste');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
            <Trash2 className="text-rose-600" size={26} />
            <span>Food Waste Prediction & Prevention</span>
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Identify stock at expiry risk before spoilage occurs, track loss costs, and automate mitigation
          </p>
        </div>
        <Button onClick={() => setShowLogModal(true)} className="flex items-center space-x-1.5 bg-rose-600 hover:bg-rose-700 shadow-sm">
          <Plus size={16} />
          <span>Log Kitchen Waste</span>
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Recorded Historical Waste</span>
          <div className="text-3xl font-black text-gray-900 mt-1 flex items-baseline space-x-1">
            <span>₹{summary?.total_recorded_waste_cost.toFixed(2) || '0.00'}</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">Culled from inventory shipments or preps</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Stock at Expiry Risk (Exposure)</span>
          <div className="text-3xl font-black text-rose-600 mt-1 flex items-baseline space-x-1">
            <span>₹{summary?.total_at_risk_cost.toFixed(2) || '0.00'}</span>
          </div>
          <p className="text-xs text-rose-600 font-medium mt-1">Expiring within 7 days unless consumed</p>
        </div>


        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Main Loss Category</span>
          <div className="text-2xl font-black text-amber-600 mt-1 capitalize">
            {summary?.by_reason ? Object.keys(summary.by_reason).reduce((a, b) => summary.by_reason[a] > summary.by_reason[b] ? a : b, 'spoiled') : 'None'}
          </div>
          <p className="text-xs text-gray-500 mt-1">Based on logged reason distribution</p>
        </div>
      </div>

      {/* At-Risk Batches Assessment Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-gray-50/70 border-b border-gray-200 flex justify-between items-center">
          <div>
            <h2 className="text-base font-bold text-gray-900 flex items-center space-x-2">
              <ShieldAlert size={18} className="text-rose-600" />
              <span>Batch-Level Waste Risk Assessments</span>
            </h2>
            <p className="text-xs text-gray-500">Continuous scoring based on FEFO remaining shelf life and consumption velocity</p>
          </div>
          <Link
            to="/optimizer"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
          >
            <span>Run Smart Menu Optimizer</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Ingredient & Batch</th>
                <th className="py-3 px-4">Remaining</th>
                <th className="py-3 px-4">Days to Expiry</th>
                <th className="py-3 px-4">Risk Level</th>
                <th className="py-3 px-4">Financial Exposure</th>
                <th className="py-3 px-4">Actionable Recommendation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={6} className="py-8 text-center text-gray-400">Assessing batch risks...</td></tr>
              ) : (summary?.assessments || []).length === 0 ? (
                <tr><td colSpan={6} className="py-8 text-center text-gray-400">All batches safely within shelf-life thresholds.</td></tr>
              ) : (
                summary?.assessments.map((a: BatchWasteAssessment) => {
                  const isHigh = a.risk_level === 'high';
                  const isMedium = a.risk_level === 'medium';

                  return (
                    <tr key={a.batch_id} className={`hover:bg-gray-50/80 transition-colors ${isHigh ? 'bg-rose-50/20' : ''}`}>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-gray-900">{a.ingredient_name}</div>
                        <div className="text-[11px] text-gray-500 font-mono">Lot: {a.batch_number}</div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-gray-900">
                        {a.remaining_qty} {a.unit}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-medium">
                        {typeof a.days_left === 'number' ? (
                          <span className={a.days_left <= 2 ? 'text-rose-600 font-bold' : 'text-gray-700'}>
                            {a.days_left <= 0 ? 'EXPIRED' : `${a.days_left} days`}
                          </span>
                        ) : (
                          <span className="text-gray-400">N/A</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                          isHigh ? 'bg-red-100 text-red-800' :
                          isMedium ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'
                        }`}>
                          {a.risk_level}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-gray-900">
                        ₹{a.financial_exposure.toFixed(2)}
                      </td>

                      <td className="py-3.5 px-4 text-xs text-gray-600 font-medium">
                        {a.recommendation}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Historical Logged Waste Records */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-gray-50/70 border-b border-gray-200 flex justify-between items-center">
          <div>
            <h2 className="text-base font-bold text-gray-900">Historical Waste Log Audit</h2>
            <p className="text-xs text-gray-500">Auditable events of culled or expired stock</p>
          </div>
          <span className="text-xs text-gray-500 font-semibold">{records.length} records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Recorded Date</th>
                <th className="py-3 px-4">Batch Reference</th>
                <th className="py-3 px-4">Quantity Wasted</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {records.length === 0 ? (
                <tr><td colSpan={5} className="py-8 text-center text-gray-400">No waste logged yet.</td></tr>
              ) : (
                records.map((r) => {
                  const b = batches.find((x) => x.id === r.batch_id);
                  return (
                    <tr key={r.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="py-3 px-4 text-xs text-gray-500">{new Date(r.recorded_at).toLocaleDateString()}</td>
                      <td className="py-3 px-4 font-mono font-medium text-gray-900">
                        {b ? b.batch_number : `Batch #${r.batch_id}`}
                      </td>
                      <td className="py-3 px-4 font-semibold text-rose-600">
                        {r.quantity} units
                      </td>
                      <td className="py-3 px-4">
                        <span className="capitalize px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                          {r.reason}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-gray-500">{r.notes || '—'}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Waste Modal */}
      {showLogModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-1">Log Kitchen Waste / Loss</h2>
            <p className="text-xs text-gray-500 mb-4">Record discarded or spoiled stock. Batch inventory will be deducted.</p>

            <form onSubmit={handleLogWaste} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Select Affected Batch
                </label>
                <select
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-900 font-medium"
                  value={newWaste.batch_id}
                  onChange={(e) => setNewWaste({ ...newWaste, batch_id: parseInt(e.target.value) })}
                >
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.batch_number} (Rem: {b.remaining_qty})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Quantity Wasted
                  </label>
                  <Input
                    className="w-full"
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={newWaste.quantity}
                    onChange={(e) => setNewWaste({ ...newWaste, quantity: parseFloat(e.target.value || '0') })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Primary Reason
                  </label>
                  <select
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-900 capitalize font-medium"
                    value={newWaste.reason}
                    onChange={(e) => setNewWaste({ ...newWaste, reason: e.target.value as WasteReason })}
                  >
                    <option value={WasteReason.SPOILED}>Spoiled / Rot</option>
                    <option value={WasteReason.EXPIRED}>Expired</option>
                    <option value={WasteReason.DAMAGED}>Handling Damage</option>
                    <option value={WasteReason.OTHER}>Other / Prep Waste</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Incident Notes
                </label>
                <Input
                  className="w-full"
                  placeholder="e.g. Rejected during morning inspection"
                  value={newWaste.notes}
                  onChange={(e) => setNewWaste({ ...newWaste, notes: e.target.value })}
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <Button type="submit" className="bg-rose-600 hover:bg-rose-700">
                  Log Discard
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WasteDashboard;
