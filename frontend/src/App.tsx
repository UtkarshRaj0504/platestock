import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import { InventoryList } from './pages/inventory/InventoryList';
import { IngredientDetails } from './pages/inventory/IngredientDetails';
import { RecipeList } from './pages/recipes/RecipeList';
import { MealScheduling } from './pages/recipes/MealScheduling';
import { SmartMenuOptimizer } from './pages/optimizer/SmartMenuOptimizer';
import { ReorderPage } from './pages/reorder/ReorderPage';
import { QrScannerPage } from './pages/qr/QrScannerPage';
import Forecasting from './pages/analytics/Forecasting';
import WasteDashboard from './pages/analytics/WasteDashboard';
import Login from './pages/Login';
import { InventoryCopilot } from './pages/copilot/InventoryCopilot';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Role } from './types';

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const { token, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500 font-medium">Loading session...</div>;
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const AdminOnlyRoute = ({ children }: { children: JSX.Element }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500 font-medium">Loading session...</div>;
  }

  if (!user || user.role !== Role.ADMIN) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route
          path="ingredients"
          element={
            <AdminOnlyRoute>
              <InventoryList />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="ingredients/:id"
          element={
            <AdminOnlyRoute>
              <IngredientDetails />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="recipes"
          element={
            <AdminOnlyRoute>
              <RecipeList />
            </AdminOnlyRoute>
          }
        />
        <Route path="scheduling" element={<MealScheduling />} />
        <Route path="optimizer" element={<SmartMenuOptimizer />} />
        <Route
          path="reorder"
          element={
            <AdminOnlyRoute>
              <ReorderPage />
            </AdminOnlyRoute>
          }
        />
        <Route path="qr-scanner" element={<QrScannerPage />} />
        <Route path="analytics/forecasting" element={<Forecasting />} />
        <Route
          path="analytics/waste"
          element={
            <AdminOnlyRoute>
              <WasteDashboard />
            </AdminOnlyRoute>
          }
        />
        <Route path="copilot" element={<InventoryCopilot />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
