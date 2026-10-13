import React, { useState } from 'react';
import { inventoryService } from '../../services/inventoryService';
import { QrCode, Search, CheckCircle2, AlertTriangle, ArrowRight, Camera } from 'lucide-react';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Link } from 'react-router-dom';

export const QrScannerPage: React.FC = () => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleLookup = async (lookupCode: string) => {
    if (!lookupCode.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await inventoryService.lookupQr(lookupCode.trim());
      setResult(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'No record matching code found.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickScan = (sample: string) => {
    setCode(sample);
    handleLookup(sample);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
          <QrCode className="text-indigo-600" size={26} />
          <span>QR & Barcode Scanning Hub</span>
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Scan or enter entity barcodes for instant ingredient identification, FEFO stock audits, and receipts
        </p>
      </div>

      {/* Camera / Manual Input Card */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Camera size={24} />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Scan Barcode / QR Label</h2>
              <p className="text-xs text-gray-500">Camera scanning with manual alphanumeric code fallback</p>
            </div>
          </div>

          {/* Sample quick buttons for viva demonstration */}
          <div className="flex items-center space-x-1.5 text-xs">
            <span className="text-gray-400 font-semibold mr-1">Demo Codes:</span>
            <button
              onClick={() => handleQuickScan('ING-1')}
              className="px-2.5 py-1 bg-gray-100 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg font-mono font-medium transition-colors cursor-pointer"
            >
              ING-1
            </button>
            <button
              onClick={() => handleQuickScan('ING-6')}
              className="px-2.5 py-1 bg-gray-100 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg font-mono font-medium transition-colors cursor-pointer"
            >
              ING-6 (Tomatoes)
            </button>
            <button
              onClick={() => handleQuickScan('BATCH-1')}
              className="px-2.5 py-1 bg-gray-100 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg font-mono font-medium transition-colors cursor-pointer"
            >
              BATCH-1
            </button>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLookup(code);
          }}
          className="flex gap-3"
        >
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
              <Search size={18} />
            </div>
            <Input
              className="w-full pl-10"
              placeholder="Enter scanned code e.g. ING-1 or BATCH-6..."
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={loading} className="shrink-0 flex items-center space-x-1.5">
            <QrCode size={16} />
            <span>{loading ? 'Resolving...' : 'Lookup Record'}</span>
          </Button>
        </form>

        {error && (
          <div className="mt-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center space-x-2">
            <AlertTriangle size={16} />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Resolved Entity Display Card */}
      {result && (
        <div className="bg-white p-6 rounded-2xl border border-indigo-200 shadow-md">
          <div className="flex items-center space-x-2 text-emerald-600 text-xs font-bold uppercase tracking-wider mb-3">
            <CheckCircle2 size={16} />
            <span>Record Resolved Successfully</span>
          </div>

          {result.type === 'ingredient' ? (
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{result.data.name}</h3>
                <div className="text-xs text-gray-500 mt-1 space-x-2">
                  <span className="uppercase font-semibold text-indigo-600">{result.data.category}</span>
                  <span>• Available: {result.data.usable_stock} {result.data.unit}</span>
                  <span>• Cost: ₹{result.data.cost_reference.toFixed(2)}/{result.data.unit}</span>
                </div>

              </div>
              <Link
                to={`/ingredients/${result.data.id}`}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-colors"
              >
                <span>Open Ingredient Operations</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  Batch: {result.data.batch_number}
                </h3>
                <div className="text-xs text-gray-500 mt-1 space-x-2">
                  <span>Ingredient: {result.ingredient?.name || `ID ${result.data.ingredient_id}`}</span>
                  <span>• Remaining: {result.data.remaining_qty}</span>
                  <span>• Status: {result.data.status}</span>
                </div>
              </div>
              <Link
                to={`/ingredients/${result.data.ingredient_id}`}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-colors"
              >
                <span>View Batches & Deduct</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
