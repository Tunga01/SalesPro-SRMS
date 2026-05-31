import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { MapPin, Calendar } from 'lucide-react';

export const Header = ({ title = '' }) => {
  const { user } = useAuth();
  
  const getTodayDate = () => {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(new Date());
  };

  return (
    <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-20 shadow-sm">
      {/* Page Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 tracking-tight">{title}</h2>
      </div>

      {/* Info elements */}
      <div className="flex items-center gap-6 text-sm text-slate-500">
        {/* Office location */}
        <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
          <MapPin className="w-4 h-4 text-primary-500" />
          <span className="font-medium text-xs text-slate-600">Huye Branch, Rwanda</span>
        </div>

        {/* Date tracker */}
        <div className="flex items-center gap-2 text-slate-600">
          <Calendar className="w-4 h-4 text-slate-400" />
          <span className="font-medium text-xs">{getTodayDate()}</span>
        </div>

        {/* Vertical divider */}
        <div className="h-6 w-px bg-slate-200" />

        {/* User status */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="block text-xs font-bold text-slate-800 leading-none">{user?.username}</span>
            <span className="inline-block text-[9px] font-bold text-slate-400 bg-slate-100 rounded px-1.5 py-0.5 uppercase tracking-wide mt-1">
              {user?.role}
            </span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-primary-50 text-primary-600 border border-primary-100 flex items-center justify-center font-bold text-sm">
            {user?.username?.substring(0, 1).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
