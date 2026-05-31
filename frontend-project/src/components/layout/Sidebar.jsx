import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  ShoppingBag, 
  Receipt, 
  LogOut,
  TrendingUp
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = () => {
  const { user, logout } = useAuth();

  const menuItems = [
    {
      path: '/dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard className="w-5 h-5" />
    },
    {
      path: '/sales',
      label: 'Sales Records',
      icon: <Receipt className="w-5 h-5" />
    },
    {
      path: '/products',
      label: 'Products Stock',
      icon: <ShoppingBag className="w-5 h-5" />
    },
    {
      path: '/customers',
      label: 'Customers List',
      icon: <Users className="w-5 h-5" />
    }
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col h-screen fixed left-0 top-0 z-30 shadow-xl border-r border-slate-800">
      {/* Brand logo header */}
      <div className="p-6 flex items-center gap-3 border-b border-slate-800 flex-shrink-0">
        <div className="p-2 rounded-lg bg-primary-500 text-white flex items-center justify-center shadow-lg shadow-primary-500/30">
          <TrendingUp className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-white font-bold text-base tracking-wide leading-none">SalesPro SRMS</h1>
          <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Huye, Rwanda</span>
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 px-4 py-6 flex flex-col gap-1.5 overflow-y-auto">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/20'
                  : 'hover:bg-slate-800/60 hover:text-white text-slate-400'
              }`
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer / User info */}
      <div className="p-4 border-t border-slate-800 flex-shrink-0 flex flex-col gap-4">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-primary-400 font-bold border border-slate-700">
            {user?.username?.substring(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate leading-tight">{user?.username}</p>
            <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider mt-0.5">{user?.role}</p>
          </div>
        </div>
        
        <button
          onClick={logout}
          className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/50 hover:bg-rose-500/10 hover:text-rose-400 transition-all text-xs font-semibold text-slate-400 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Log Out Session</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
