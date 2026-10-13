import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  UtensilsCrossed,
  CalendarDays,
  TrendingUp,
  Trash2,
  Bot,
  ShoppingCart,
  QrCode,
  LogOut,
  ChefHat
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Role } from '../types';
import { isAdmin } from '../utils/permissionUtils';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Menu items that are visible to all authenticated users
  const commonMenuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Meal Scheduling', path: '/scheduling', icon: CalendarDays },
    { name: 'QR & Barcode Hub', path: '/qr-scanner', icon: QrCode },
    { name: 'Smart Menu Optimizer', path: '/optimizer', icon: ChefHat },
    { name: 'Demand Forecasting', path: '/analytics/forecasting', icon: TrendingUp },
    { name: 'AI Inventory Copilot', path: '/copilot', icon: Bot },
  ];

  // Admin-only menu items
  const adminOnlyMenuItems = [
    { name: 'Inventory & FEFO', path: '/ingredients', icon: Package },
    { name: 'Recipes', path: '/recipes', icon: UtensilsCrossed },
    { name: 'Reorder & Orders', path: '/reorder', icon: ShoppingCart },
    { name: 'Food Waste Tracker', path: '/analytics/waste', icon: Trash2 },
  ];

  // Combine menu items based on user role
  const menuItems = isAdmin(user) ? [...commonMenuItems, ...adminOnlyMenuItems] : commonMenuItems;

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 min-h-screen p-4 flex flex-col justify-between border-r border-slate-800 shrink-0">
      <div>
        {/* Brand */}
        <div className="flex items-center space-x-3 px-3 py-4 mb-4 border-b border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/30">
            <ChefHat size={22} />
          </div>
          <div>
            <h2 className="text-base font-bold text-white leading-tight">PlateStock</h2>
            <p className="text-[11px] text-indigo-400 font-medium">Smart Kitchen AI</p>
          </div>
        </div>

        {/* Menu */}
        <nav className="space-y-1">
          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                }`
              }
            >
              <item.icon size={18} className="shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* User profile & Logout */}
      <div className="pt-4 border-t border-slate-800">
        <div className="px-3 py-2 mb-2 bg-slate-800/60 rounded-xl flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs uppercase border border-indigo-500/30">
            {user?.name ? user.name[0] : 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold text-white truncate">{user?.name || 'User'}</div>
            <div className="text-[10px] text-slate-400 uppercase font-mono">
              {user?.role === Role.ADMIN ? 'Manager (Admin)' : 'Kitchen Staff'}
            </div>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center space-x-2 p-2.5 rounded-xl hover:bg-red-500/10 text-red-400 hover:text-red-300 text-sm font-medium transition-colors cursor-pointer"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
