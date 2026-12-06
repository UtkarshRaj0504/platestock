import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ChefHat, Lock, Mail, ArrowRight, ShieldCheck, UserCheck, AlertCircle, Sparkles } from 'lucide-react';
import { apiBaseURL, isApiUrlConfigured } from '../api/client';

function getLoginErrorMessage(err: any): string {
  const detail = err?.response?.data?.detail;
  if (typeof detail === 'string') {
    return detail;
  }
  if (!err?.response && err?.message?.includes('Network Error')) {
    if (!isApiUrlConfigured) {
      return 'Backend API URL (VITE_API_URL) is not configured for this deployment. Set VITE_API_URL to your FastAPI URL and rebuild the frontend.';
    }
    return `Cannot connect to backend server (${apiBaseURL}). Make sure the FastAPI server is running and CORS allows this origin.`;
  }
  if (err?.response?.status >= 500) {
    return `Backend server error (${err.response.status}). Check FastAPI logs and database connection.`;
  }
  return 'Incorrect email or password. Please verify your credentials.';
}

const Login: React.FC = () => {
  const [email, setEmail] = useState('admin@kitchen.local');
  const [password, setPassword] = useState('admin123dev');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login({ email: email.trim(), password });
      navigate('/');
    } catch (err: any) {
      console.error('Login error:', err);
      setError(getLoginErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
    setLoading(true);
    login({ email: demoEmail, password: demoPass })
      .then(() => navigate('/'))
      .catch((err: any) => {
        console.error('Quick login error:', err);
        setError(getLoginErrorMessage(err));
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 shadow-lg shadow-indigo-500/30 mb-3 text-white">
            <ChefHat size={34} />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">PlateStock</h1>
          <p className="text-sm text-indigo-200 mt-1">Smart Institutional Kitchen Inventory & AI Forecasting</p>
        </div>

        {/* Main Card */}
        <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/20">
          <div className="flex items-center justify-between mb-6 pb-3 border-b border-gray-100">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Sign In</h2>
              <p className="text-xs text-gray-500">Access kitchen operations portal</p>
            </div>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5 animate-pulse"></span>
              Live Demo
            </span>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start space-x-2.5 text-red-700 text-sm">
              <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-500" />
              <div className="flex-1 font-medium">{error}</div>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Mail size={18} />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="admin@kitchen.local"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-gray-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Lock size={18} />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-gray-900"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-60 text-white font-semibold rounded-xl shadow-md shadow-indigo-500/20 flex items-center justify-center space-x-2 transition-all cursor-pointer"
            >
              {loading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Quick 1-Click Demo Accounts */}
          <div className="mt-6 pt-5 border-t border-gray-100">
            <div className="flex items-center space-x-1.5 text-xs font-semibold text-gray-500 mb-3">
              <Sparkles size={14} className="text-amber-500" />
              <span>1-CLICK DEMO LOGIN ACCOUNTS</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleQuickLogin('admin@kitchen.local', 'admin123dev')}
                className="p-3 text-left border border-indigo-100 rounded-xl hover:border-indigo-400 hover:bg-indigo-50/50 transition-all group cursor-pointer bg-white"
              >
                <div className="flex items-center space-x-1.5 text-indigo-700 font-semibold text-xs mb-0.5">
                  <ShieldCheck size={14} />
                  <span>Manager (Admin)</span>
                </div>
                <div className="text-[11px] text-gray-500 truncate">admin@kitchen.local</div>
                <div className="text-[10px] text-indigo-500 font-medium mt-1">admin123dev</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('staff@kitchen.local', 'staff123dev')}
                className="p-3 text-left border border-emerald-100 rounded-xl hover:border-emerald-400 hover:bg-emerald-50/50 transition-all group cursor-pointer bg-white"
              >
                <div className="flex items-center space-x-1.5 text-emerald-700 font-semibold text-xs mb-0.5">
                  <UserCheck size={14} />
                  <span>Kitchen Staff</span>
                </div>
                <div className="text-[11px] text-gray-500 truncate">staff@kitchen.local</div>
                <div className="text-[10px] text-emerald-500 font-medium mt-1">staff123dev</div>
              </button>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-6 text-center text-xs text-indigo-200/80">
          Third-Year CSE Engineering Project • Institutional Kitchen Smart Inventory
        </div>
      </div>
    </div>
  );
};

export default Login;
