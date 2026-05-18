import React from 'react';
import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Menu as MenuIcon, QrCode, LogOut, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/Button';

export function AdminLayout() {
  const { user, loading, logout } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex justify-center items-center">
        <Loader2 className="animate-spin text-amber-500" size={48} />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Menu Manager', path: '/admin/menu', icon: MenuIcon },
    { name: 'QR Codes', path: '/admin/qr', icon: QrCode },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-zinc-900 border-r border-zinc-800 p-6 flex flex-col md:min-h-screen shrink-0">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center font-bold text-zinc-950">
            A
          </div>
          <span className="font-bold text-white text-lg">Admin Portal</span>
        </div>

        <nav className="flex-1 space-y-2 flex md:flex-col overflow-x-auto md:overflow-visible pb-4 md:pb-0 mb-4 md:mb-0 scrollbar-hide">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors whitespace-nowrap ${
                  isActive 
                    ? 'bg-amber-500/10 text-amber-500 font-medium' 
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
                }`}
              >
                <Icon size={20} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pt-6 border-t border-zinc-800">
          <p className="text-xs text-zinc-500 mb-4 px-2 truncate">{user.email}</p>
          <Button variant="ghost" onClick={logout} className="w-full justify-start text-zinc-400 hover:text-red-400 hover:bg-red-500/10">
            <LogOut size={18} className="mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
