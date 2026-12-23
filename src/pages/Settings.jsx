import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Building2, Sliders, ShieldCheck, LogOut, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../components/Toast';

export default function Settings() {
  const { admin, updateAdminProfile, changePassword, logout } = useAuth();
  const { settings, updateSettings } = useLibrary();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    name: admin.name,
    email: admin.email,
    phone: admin.phone,
    avatar: admin.avatar,
  });

  const [libSettings, setLibSettings] = useState({
    libraryName: settings.libraryName,
    libraryAddress: settings.libraryAddress,
    contactEmail: settings.contactEmail,
    contactPhone: settings.contactPhone,
    openingHours: settings.openingHours,
    defaultBorrowDays: settings.defaultBorrowDays,
    maxBooksPerMember: settings.maxBooksPerMember,
    dailyFineRate: settings.dailyFineRate,
    enableNotifications: settings.enableNotifications,
    darkMode: settings.darkMode,
  });

  const [passwords, setPasswords] = useState({
    current: '',
    next: '',
    confirm: '',
  });

  const saveProfile = (e) => {
    e.preventDefault();
    updateAdminProfile(profile);
    showToast({ type: 'success', title: 'Profile Saved', message: 'Admin profile updated.' });
  };

  const saveLibraryAndSystem = (e) => {
    e.preventDefault();
    updateSettings({
      ...libSettings,
      defaultBorrowDays: Number(libSettings.defaultBorrowDays),
      maxBooksPerMember: Number(libSettings.maxBooksPerMember),
      dailyFineRate: Number(libSettings.dailyFineRate),
    });
    showToast({
      type: 'success',
      title: 'Settings Saved',
      message: 'Library and system configuration updated.',
    });
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    if (!passwords.current || !passwords.next) {
      showToast({ type: 'warning', title: 'Missing Fields', message: 'Fill all password fields.' });
      return;
    }
    if (passwords.next !== passwords.confirm) {
      showToast({ type: 'error', title: 'Mismatch', message: 'New passwords do not match.' });
      return;
    }
    const res = changePassword(passwords.current, passwords.next);
    if (!res.success) {
      showToast({ type: 'error', title: 'Error', message: res.error });
      return;
    }
    setPasswords({ current: '', next: '', confirm: '' });
    showToast({ type: 'success', title: 'Password Updated', message: 'Admin password changed.' });
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Admin Settings
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Configure your administrator profile, library details, circulation rules, and security.
        </p>
      </div>

      {/* Profile Settings */}
      <form onSubmit={saveProfile} className="saas-card p-6 space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
          <User className="w-5 h-5 text-secondary" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Profile Settings</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Admin Name
            </label>
            <input
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Phone Number
            </label>
            <input
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Profile Image URL
            </label>
            <input
              value={profile.avatar}
              onChange={(e) => setProfile({ ...profile, avatar: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-secondary hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save Profile
          </button>
        </div>
      </form>

      {/* Library & System Settings */}
      <form onSubmit={saveLibraryAndSystem} className="saas-card p-6 space-y-6">
        <div>
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
            <Building2 className="w-5 h-5 text-secondary" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Library Settings</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Library Name
              </label>
              <input
                value={libSettings.libraryName}
                onChange={(e) => setLibSettings({ ...libSettings, libraryName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Opening Hours
              </label>
              <input
                value={libSettings.openingHours}
                onChange={(e) => setLibSettings({ ...libSettings, openingHours: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Library Address
              </label>
              <input
                value={libSettings.libraryAddress}
                onChange={(e) => setLibSettings({ ...libSettings, libraryAddress: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Contact Email
              </label>
              <input
                value={libSettings.contactEmail}
                onChange={(e) => setLibSettings({ ...libSettings, contactEmail: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Contact Phone
              </label>
              <input
                value={libSettings.contactPhone}
                onChange={(e) => setLibSettings({ ...libSettings, contactPhone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
            <Sliders className="w-5 h-5 text-accent" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">System Settings</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Default Borrowing Period (Days)
              </label>
              <input
                type="number"
                min={1}
                value={libSettings.defaultBorrowDays}
                onChange={(e) =>
                  setLibSettings({ ...libSettings, defaultBorrowDays: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Max Books Per Member
              </label>
              <input
                type="number"
                min={1}
                value={libSettings.maxBooksPerMember}
                onChange={(e) =>
                  setLibSettings({ ...libSettings, maxBooksPerMember: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Daily Fine Rate ($)
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                value={libSettings.dailyFineRate}
                onChange={(e) => setLibSettings({ ...libSettings, dailyFineRate: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 mt-4">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={libSettings.enableNotifications}
                onChange={(e) =>
                  setLibSettings({ ...libSettings, enableNotifications: e.target.checked })
                }
                className="w-4 h-4 rounded text-secondary"
              />
              Enable Overdue & Reservation Notifications
            </label>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={libSettings.darkMode}
                onChange={(e) => setLibSettings({ ...libSettings, darkMode: e.target.checked })}
                className="w-4 h-4 rounded text-secondary"
              />
              Dark Mode Theme
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-secondary hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save System Settings
          </button>
        </div>
      </form>

      {/* Security Settings */}
      <form onSubmit={handlePasswordChange} className="saas-card p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Security & Session Management
            </h2>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="px-3.5 py-1.5 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-red-100"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout Session
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Current Password
            </label>
            <input
              type="password"
              value={passwords.current}
              onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              New Password
            </label>
            <input
              type="password"
              value={passwords.next}
              onChange={(e) => setPasswords({ ...passwords, next: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              value={passwords.confirm}
              onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
        </div>
        <div className="flex justify-between items-center pt-2">
          <span className="text-xs text-slate-500">
            Active session authenticated as <strong>{admin.email}</strong>
          </span>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-primary hover:bg-slate-800 text-white text-sm font-semibold"
          >
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}
