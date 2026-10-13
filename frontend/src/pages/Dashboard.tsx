import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { dashboardService, DashboardData } from '../services/dashboardService';
import { useAuth } from '../context/AuthContext';
import { canViewCosts } from '../utils/permissionUtils';
import {
  Package,
  AlertTriangle,
  DollarSign,
  Activity,
  Calendar,
  ArrowRight,
  TrendingUp,
  Clock,
  Sparkles,
  Bot
} from 'lucide-react';

const Dashboard = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    dashboardService.getSummaryMetrics()
      .then(setData)
      .catch((err) => console.error('Failed to load dashboard metrics', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-8 max-w-7xl mx-auto space-y-6">
        <div className="h-8 bg-gray-200 rounded-lg w-48 animate-pulse mb-6"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-gray-200 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-3xl p-6 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-1">
            <Sparkles size={14} className="text-amber-400" />
            <span>AI-Driven Kitchen Management System</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Institutional Kitchen Overview</h1>
          <p className="text-sm text-indigo-200 mt-1">Live tracking of batches, FEFO consumption, expiry risks & meal schedules</p>
        </div>
        <div className="flex items-center space-x-2 shrink-0">
          <Link
            to="/copilot"
            className="px-4 py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl text-xs font-semibold shadow-md flex items-center space-x-1.5 transition-all"
          >
            <Bot size={16} />
            <span>Ask AI Copilot</span>
          </Link>
          <Link
            to="/optimizer"
            className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold backdrop-blur-md border border-white/20 transition-all"
          >
            Optimize Menu
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Active Ingredients</p>
            <p className="text-3xl font-black text-gray-900 mt-1">{data?.totalIngredients || 0}</p>
            <p className="text-xs text-indigo-600 font-medium mt-1">{data?.activeBatches || 0} batches tracked</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Package size={24} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Low Stock Items</p>
            <p className="text-3xl font-black text-amber-600 mt-1">{data?.lowStockIngredients || 0}</p>
            <Link to="/reorder" className="text-xs text-amber-600 hover:underline font-medium mt-1 inline-block">
              Review reorders →
            </Link>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <AlertTriangle size={24} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Expiring in 7 Days</p>
            <p className="text-3xl font-black text-rose-600 mt-1">{data?.expiringBatches || 0}</p>
            <Link to="/analytics/waste" className="text-xs text-rose-600 hover:underline font-medium mt-1 inline-block">
              Prevent waste →
            </Link>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <Clock size={24} />
          </div>
        </div>

        {canViewCosts(user) && (
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Recorded Waste</p>
              <p className="text-3xl font-black text-slate-900 mt-1">₹{data?.totalWasteValue?.toFixed(2) || '0.00'}</p>
              <p className="text-xs text-gray-400 font-medium mt-1">Culled & spoiled loss</p>
            </div>

            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <DollarSign size={24} />
            </div>
          </div>
        )}
      </div>

      {/* Main Grid: Chart and Expiring Batches */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Consumption Trends Chart */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-base font-bold text-gray-900 flex items-center space-x-2">
                <TrendingUp size={18} className="text-indigo-600" />
                <span>Daily Consumption Trends (Past 7 Days)</span>
              </h2>
              <p className="text-xs text-gray-500">Actual kitchen ingredient consumption recorded via FEFO</p>
            </div>
            <span className="text-xs bg-indigo-50 text-indigo-700 font-semibold px-2.5 py-1 rounded-full">
              Live Movements
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.consumptionTrends || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} unit=" kg" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  formatter={(val: any) => [`${val} units`, 'Consumed']}
                />
                <Bar dataKey="consumption" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expiring Batches Alert Widget */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-base font-bold text-gray-900 flex items-center space-x-1.5">
                <Clock size={18} className="text-rose-600" />
                <span>Expiring Batches</span>
              </h2>
              <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                FEFO Priority
              </span>
            </div>

            <div className="space-y-3">
              {(data?.expiringItems || []).length === 0 ? (
                <div className="py-10 text-center text-gray-400 text-xs">
                  No batches expiring in the next 7 days!
                </div>
              ) : (
                data?.expiringItems.slice(0, 4).map((item) => (
                  <div key={item.id} className="p-3 rounded-xl border border-rose-100 bg-rose-50/40 flex justify-between items-center">
                    <div>
                      <div className="font-semibold text-sm text-gray-900">{item.ingredient_name}</div>
                      <div className="text-[11px] text-gray-500 font-mono">
                        Batch: {item.batch_number} • {item.remaining_qty} {item.unit}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-rose-600 bg-rose-100 px-2 py-0.5 rounded-full">
                        {item.days_left <= 0 ? 'EXPIRED' : `${item.days_left}d left`}
                      </span>
                      <div className="text-[10px] text-gray-500 mt-1">₹{item.cost_at_risk} at risk</div>
                    </div>

                  </div>
                ))
              )}
            </div>
          </div>

          <Link
            to="/optimizer"
            className="mt-4 w-full py-2.5 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold rounded-xl text-xs text-center transition-colors flex items-center justify-center space-x-1"
          >
            <span>Auto-Use in Menu Optimizer</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* Secondary Grid: Upcoming Meals & Recent Movements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Scheduled Meals */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-bold text-gray-900 flex items-center space-x-2">
              <Calendar size={18} className="text-indigo-600" />
              <span>Upcoming Scheduled Meals</span>
            </h2>
            <Link to="/scheduling" className="text-xs text-indigo-600 hover:underline font-semibold">
              Manage schedule →
            </Link>
          </div>

          <div className="space-y-3">
            {(data?.upcomingMeals || []).length === 0 ? (
              <div className="py-8 text-center text-gray-400 text-xs">No upcoming meals scheduled.</div>
            ) : (
              data?.upcomingMeals.map((meal) => (
                <div key={meal.id} className="p-3.5 rounded-xl border border-gray-100 hover:border-indigo-200 bg-gray-50/50 flex justify-between items-center transition-all">
                  <div>
                    <div className="font-bold text-sm text-gray-900">{meal.recipe_name}</div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      <span className="capitalize font-medium text-indigo-600">{meal.meal_type}</span> • {meal.meal_date} • {meal.expected_diners} diners
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase ${
                    meal.status === 'planned' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                  }`}>
                    {meal.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Stock Movements */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-bold text-gray-900 flex items-center space-x-2">
              <Activity size={18} className="text-indigo-600" />
              <span>Recent Inventory Ledger Movements</span>
            </h2>
            <Link to="/ingredients" className="text-xs text-indigo-600 hover:underline font-semibold">
              View all inventory →
            </Link>
          </div>

          <div className="space-y-3">
            {(data?.recentMovements || []).length === 0 ? (
              <div className="py-8 text-center text-gray-400 text-xs">No movements recorded yet.</div>
            ) : (
              data?.recentMovements.map((move) => (
                <div key={move.id} className="p-3 rounded-xl border border-gray-100 bg-gray-50/50 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-gray-900">{move.ingredient_name}</span>
                    <span className="text-gray-400 text-[11px] ml-2">{move.date}</span>
                    <div className="text-[11px] text-gray-500 mt-0.5">{move.details}</div>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                      move.type === 'receipt' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
                    }`}>
                      {move.type === 'receipt' ? `+${move.quantity}` : `-${move.quantity}`} {move.unit}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
