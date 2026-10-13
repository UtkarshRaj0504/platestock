import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { inventoryService } from '../../services/inventoryService';

interface Props {
  ingredientId: number;
  onClose: () => void;
  onSuccess: () => void;
}

export const ConsumeStockModal: React.FC<Props> = ({ ingredientId, onClose, onSuccess }) => {
  const [quantity, setQuantity] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await inventoryService.consumeStock(ingredientId, parseFloat(quantity));
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to consume stock');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Consume Stock (FEFO)</h2>
        <p className="text-xs text-gray-500 mb-4">Stock will be automatically deducted from the earliest expiring batch.</p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
              Quantity to Consume
            </label>
            <Input
              className="w-full"
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder="e.g. 5.5"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Deducting...' : 'Confirm Consumption'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
