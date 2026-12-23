import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  ChevronRight,
  ChevronDown,
  User,
  Settings,
  LogOut,
  AlertCircle,
  CalendarClock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLibrary, calcOverdueDays } from '../context/LibraryContext';
import { useToast } from './Toast';

const ROUTE_TITLES = {
  '/dashboard': 'Dashboard',
  '/books': 'Book Management',
  '/members': 'Member Management',
  '/issue': 'Issue Books',
  '/return': 'Return Books',
  '/reservations': 'Book Reservations',
  '/fines': 'Fine Management',
  '/categories': 'Categories',
  '/reports': 'Reports & Analytics',
  '/settings': 'Settings',
};

export default function Navbar({ onToggleSidebar, onOpenMobileSidebar }) {
  const { admin, logout } = useAuth();
  const { settings, toggleDarkMode, globalSearch, setGlobalSearch, issues, reservations, books } =
    useLibrary();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentTitle = ROUTE_TITLES[location.pathname] || 'Dashboard';

  const overdueList = issues.filter(
    (i) => i.status !== 'Returned' && (i.status === 'Overdue' || calcOverdueDays(i.dueDate) > 0)
  );
  const pendingReservations = reservations.filter((r) => r.status === 'Pending');
  const totalNotifications = overdueList.length + pendingReservations.length;

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter' && globalSearch.trim()) {
      navigate('/books');
    }
  };

  const handleLogout = () => {
    logout();
    showToast({ type: 'info', title: 'Signed Out', message: 'Session ended.' });
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 h-16 px-4 sm:px-6 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-4 no-print">
      {/* Left: Toggle + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onToggleSidebar}
          className="hidden lg:flex p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors"
          aria-label="Toggle sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav className="hidden sm:flex items-center gap-1.5 text-sm truncate">
          <span className="text-slate-400 font-medium">Admin</span>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="font-bold text-slate-900 dark:text-white truncate">{currentTitle}</span>
        </nav>
      </div>

      {/* Center: Global Search */}
      <div className="flex-1 max-w-md hidden md:block">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search books, ISBN, or press Enter..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 border border-transparent focus:border-secondary/40 focus:bg-white dark:focus:bg-slate-900 text-sm text-slate-800 dark:text-slate-100 focus:outline-none transition-all"
          />
        </div>
      </div>

      {/* Right: Theme, Notifications, Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors"
          aria-label="Toggle theme"
        >
          {settings.darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen((o) => !o)}
            className="relative p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {totalNotifications > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  Notifications
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-secondary/10 text-secondary">
                  {totalNotifications} alerts
                </span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {overdueList.slice(0, 3).map((item) => {
                  const book = books.find((b) => b.id === item.bookId);
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setNotifOpen(false);
                        navigate('/return');
                      }}
                      className="w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 flex items-start gap-3 transition-colors"
                    >
                      <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                          Overdue: {book?.title || item.bookId}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Due {item.dueDate} • {calcOverdueDays(item.dueDate)} days overdue
                        </p>
                      </div>
                    </button>
                  );
                })}
                {pendingReservations.slice(0, 2).map((res) => {
                  const book = books.find((b) => b.id === res.bookId);
                  return (
                    <button
                      key={res.id}
                      onClick={() => {
                        setNotifOpen(false);
                        navigate('/reservations');
                      }}
                      className="w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 flex items-start gap-3 transition-colors"
                    >
                      <CalendarClock className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                          Pending Reservation
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {book?.title || res.bookId} • Expires {res.expiryDate}
                        </p>
                      </div>
                    </button>
                  );
                })}
                {totalNotifications === 0 && (
                  <p className="px-4 py-6 text-center text-xs text-slate-500">
                    All caught up! No pending alerts.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen((o) => !o)}
            className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <img
              src={admin.avatar}
              alt={admin.name}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-secondary/30"
            />
            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                {admin.name}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">{admin.role}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400 hidden sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200/80 dark:border-slate-800 py-1.5 z-50">
              <button
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/settings');
                }}
                className="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5"
              >
                <User className="w-4 h-4 text-slate-400" />
                Admin Profile
              </button>
              <button
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/settings');
                }}
                className="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                System Settings
              </button>
              <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
              <button
                onClick={handleLogout}
                className="w-full px-4 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center gap-2.5"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
