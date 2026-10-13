import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { inventoryService } from '../../services/inventoryService';
import { Ingredient, IngredientBatch, IngredientHistory } from '../../types';
import { Button } from '../../components/ui/Button';
import { ReceiveStockModal } from '../../components/inventory/ReceiveStockModal';
import { ConsumeStockModal } from '../../components/inventory/ConsumeStockModal';
import { ArrowLeft, Plus, Minus, QrCode, AlertTriangle, ShieldCheck, Clock, History } from 'lucide-react';

export const IngredientDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [ingredient, setIngredient] = useState<Ingredient | null>(null);
  const [batches, setBatches] = useState<IngredientBatch[]>([]);
  const [history, setHistory] = useState<IngredientHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [showConsumeModal, setShowConsumeModal] = useState(false);

  const fetchInventory = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const ingId = parseInt(id);
      const [ingData, batchData, historyData] = await Promise.all([
        inventoryService.getIngredient(ingId),
        inventoryService.getBatches(ingId),
        inventoryService.getHistory(ingId)
      ]);
      setIngredient(ingData);
      setBatches(batchData);
      setHistory(historyData);
    } catch (err: any) {
      setError(err.message || 'Failed to load ingredient details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [id]);

  if (loading) {
    return <div className="p-8 text-center text-gray-500 font-medium animate-pulse">Loading ingredient details...</div>;
  }
  if (error || !ingredient) {
    return (
      <div className="p-8 max-w-xl mx-auto text-center">
        <div className="p-4 bg-red-50 text-red-700 rounded-2xl mb-4">{error || 'Ingredient not found'}</div>
        <Link to="/ingredients" className="text-indigo-600 font-semibold hover:underline">← Back to inventory</Link>
      </div>
    );
  }

  const isLowStock = (ingredient.usable_stock || 0) <= (ingredient.min_stock || ingredient.safety_stock);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link to="/ingredients" className="inline-flex items-center space-x-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 mb-2">
            <ArrowLeft size={14} />
            <span>Back to Inventory</span>
          </Link>
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-bold text-gray-900">{ingredient.name}</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 uppercase">
              {ingredient.category}
            </span>
            {isLowStock ? (
              <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                <AlertTriangle size={12} />
                <span>Low Stock</span>
              </span>
            ) : (
              <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                <ShieldCheck size={12} />
                <span>Stock Healthy</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button onClick={() => setShowReceiveModal(true)} className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-700">
            <Plus size={16} />
            <span>Receive Stock</span>
          </Button>
          <Button onClick={() => setShowConsumeModal(true)} className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700">
            <Minus size={16} />
            <span>Consume (FEFO)</span>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <div className="text-xs font-semibold text-gray-500 uppercase">Usable Available Stock</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {ingredient.usable_stock || 0} <span className="text-sm font-normal text-gray-500">{ingredient.unit}</span>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <div className="text-xs font-semibold text-gray-500 uppercase">Minimum Stock Threshold</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {ingredient.min_stock} <span className="text-sm font-normal text-gray-500">{ingredient.unit}</span>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <div className="text-xs font-semibold text-gray-500 uppercase">Safety Stock Buffer</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {ingredient.safety_stock} <span className="text-sm font-normal text-gray-500">{ingredient.unit}</span>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <div className="text-xs font-semibold text-gray-500 uppercase">Reference Purchase Cost</div>
          <div className="text-2xl font-bold text-indigo-600 mt-1">
            ₹{ingredient.cost_reference.toFixed(2)} <span className="text-xs font-normal text-gray-500">/{ingredient.unit}</span>
          </div>
        </div>

      </div>

      {/* Batches Table (FEFO) */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-gray-50/70 border-b border-gray-200 flex justify-between items-center">
          <div>
            <h2 className="text-base font-bold text-gray-900 flex items-center space-x-2">
              <Clock size={18} className="text-indigo-600" />
              <span>Batches & FEFO Priority</span>
            </h2>
            <p className="text-xs text-gray-500">First-Expired-First-Out prioritized consumption queue</p>
          </div>
          <span className="text-xs font-medium text-gray-500">{batches.length} total batches</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Batch Number</th>
                <th className="py-3 px-4">Received</th>
                <th className="py-3 px-4">Remaining</th>
                <th className="py-3 px-4">Unit Cost</th>
                <th className="py-3 px-4">Expiry Date</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {batches.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-400">No batches recorded for this ingredient.</td>
                </tr>
              ) : (
                batches.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-gray-900">{b.batch_number}</td>
                    <td className="py-3 px-4 text-gray-600">{b.received_qty} {ingredient.unit}</td>
                    <td className="py-3 px-4 font-semibold text-gray-900">{b.remaining_qty} {ingredient.unit}</td>
                    <td className="py-3 px-4 text-gray-600">₹{b.unit_cost.toFixed(2)}</td>

                    <td className="py-3 px-4">
                      {b.expiry_date ? (
                        <span className="text-xs font-medium text-gray-700">
                          {new Date(b.expiry_date).toLocaleDateString()}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">Non-perishable</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${
                        b.status === 'available' ? 'bg-green-100 text-green-800' :
                        b.status === 'expired' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Movement History */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-gray-50/70 border-b border-gray-200 flex items-center space-x-2">
          <History size={18} className="text-indigo-600" />
          <h2 className="text-base font-bold text-gray-900">Stock Movement Audit Ledger</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Quantity</th>
                <th className="py-3 px-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-gray-400">No stock movements recorded yet.</td>
                </tr>
              ) : (
                history.map((h) => (
                  <tr key={h.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3 px-4 text-xs text-gray-500">{new Date(h.date).toLocaleString()}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${
                        h.type === 'receipt' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                      }`}>
                        {h.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-gray-900">{h.quantity} {ingredient.unit}</td>
                    <td className="py-3 px-4 text-xs text-gray-600">{h.details || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* QR Code Identification Card */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-5 rounded-2xl border border-indigo-100 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-indigo-600 border border-indigo-100">
            <QrCode size={26} />
          </div>
          <div>
            <div className="text-sm font-bold text-gray-900">QR Code Label: ING-{ingredient.id}</div>
            <div className="text-xs text-gray-500">Print or scan this identifier using the QR Scanner Hub</div>
          </div>
        </div>
        <Link
          to={`/qr-scanner?code=ING-${ingredient.id}`}
          className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors"
        >
          View QR Scanner Hub
        </Link>
      </div>

      {/* Modals */}
      {showReceiveModal && (
        <ReceiveStockModal
          ingredientId={ingredient.id}
          onClose={() => setShowReceiveModal(false)}
          onSuccess={fetchInventory}
        />
      )}
      {showConsumeModal && (
        <ConsumeStockModal
          ingredientId={ingredient.id}
          onClose={() => setShowConsumeModal(false)}
          onSuccess={fetchInventory}
        />
      )}
    </div>
  );
};
