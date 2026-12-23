import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  BookUp,
  BookDown,
  CalendarClock,
  Receipt,
  FolderKanban,
  BarChart3,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from './Toast';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/books', label: 'Book Management', icon: BookOpen },
  { to: '/members', label: 'Member Management', icon: Users },
  { to: '/issue', label: 'Issue Books', icon: BookUp },
  { to: '/return', label: 'Return Books', icon: BookDown },
  { to: '/reservations', label: 'Book Reservations', icon: CalendarClock },
  { to: '/fines', label: 'Fine Management', icon: Receipt },
  { to: '/categories', label: 'Categories', icon: FolderKanban },
  { to: '/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ collapsed, mobileOpen, onCloseMobile }) {
  const { logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    showToast({ type: 'info', title: 'Signed Out', message: 'You have been logged out safely.' });
    navigate('/login', { replace: true });
  };

  const renderNavContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-primary text-white select-none">
      {/* Brand Header */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-secondary to-accent flex items-center justify-center shrink-0 shadow-lg shadow-secondary/30">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          {(!collapsed || isMobile) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="whitespace-nowrap"
            >
              <span className="font-extrabold text-base tracking-tight block leading-none">
                Athenaeum
              </span>
              <span className="text-[10px] text-blue-200/70 font-medium">Library SaaS</span>
            </motion.div>
          )}
        </div>
        {isMobile && (
          <button
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => isMobile && onCloseMobile()}
            title={collapsed && !isMobile ? label : undefined}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-secondary to-accent text-white shadow-lg shadow-secondary/25'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`
            }
          >
            <Icon className="w-5 h-5 shrink-0" />
            {(!collapsed || isMobile) && <span className="truncate">{label}</span>}

            {/* Tooltip when collapsed on desktop */}
            {collapsed && !isMobile && (
              <span className="pointer-events-none absolute left-full ml-3 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-xl z-50 border border-slate-700">
                {label}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-white/10 shrink-0">
        <button
          onClick={handleLogout}
          title={collapsed && !isMobile ? 'Logout' : undefined}
          className="group relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-300 hover:text-white hover:bg-red-500/20 transition-colors"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {(!collapsed || isMobile) && <span>Logout</span>}
          {collapsed && !isMobile && (
            <span className="pointer-events-none absolute left-full ml-3 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-xl z-50 border border-slate-700">
              Logout
            </span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 76 : 256 }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className="hidden lg:block shrink-0 h-screen sticky top-0 z-30 no-print"
      >
        {renderNavContent(false)}
      </motion.aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden no-print">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ type: 'spring', damping: 25, stiffness: 250 }}
              className="relative z-10 w-64 h-full"
            >
              {renderNavContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
