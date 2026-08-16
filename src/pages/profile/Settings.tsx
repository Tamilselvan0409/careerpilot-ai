import React, { useState } from 'react';
import { Settings as SettingsIcon, Bell, Palette, Shield, Save, Moon, Sun, Trash2, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { Alert } from '../../components/ui/Alert';
import { LoadingSpinner } from '../../components/ui/Loading';

export const SettingsPage: React.FC = () => {
  const { user, profile, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const save = async () => {
    setSaving(true);
    setAlert(null);
    try {
      localStorage.setItem('careerpilot-settings', JSON.stringify({ notifEnabled, weeklyDigest }));
      await new Promise(r => setTimeout(r, 400));
      setAlert({ type: 'success', msg: 'Settings saved successfully!' });
    } catch {
      setAlert({ type: 'error', msg: 'Failed to save settings.' });
    }
    setSaving(false);
  };

  const deleteAccount = async () => {
    if (!user) return;
    if (!confirm('Are you sure? This will permanently delete your account and all data. This cannot be undone.')) return;
    setDeleting(true);
    try {
      await supabase.from('profiles').delete().eq('user_id', user.id);
      await signOut();
    } catch {
      setAlert({ type: 'error', msg: 'Failed to delete account. Please contact support.' });
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-primary-600/20 flex items-center justify-center">
          <SettingsIcon size={20} className="text-primary-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Settings</h2>
          <p className="text-sm text-surface-400">Manage your preferences and account</p>
        </div>
      </div>

      {alert && <Alert type={alert.type} message={alert.msg} onClose={() => setAlert(null)} />}

      {/* Appearance */}
      <div className="card">
        <div className="flex items-center gap-2 mb-5">
          <Palette size={18} className="text-primary-400" />
          <h3 className="text-white font-semibold">Appearance</h3>
        </div>
        <div className="flex items-center justify-between py-3">
          <div>
            <p className="text-sm font-medium text-white">Dark Mode</p>
            <p className="text-xs text-surface-400">Toggle between dark and light theme</p>
          </div>
          <button
            onClick={toggleTheme}
            className={`relative w-12 h-6 rounded-full transition-colors ${theme === 'dark' ? 'bg-primary-600' : 'bg-surface-400'}`}
          >
            <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white flex items-center justify-center transition-transform ${theme === 'dark' ? 'translate-x-0' : 'translate-x-6'}`}>
              {theme === 'dark' ? <Moon size={10} className="text-primary-600" /> : <Sun size={10} className="text-yellow-500" />}
            </span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      <div className="card">
        <div className="flex items-center gap-2 mb-5">
          <Bell size={18} className="text-primary-400" />
          <h3 className="text-white font-semibold">Notifications</h3>
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-between py-3 border-b border-white/5">
            <div>
              <p className="text-sm font-medium text-white">Push Notifications</p>
              <p className="text-xs text-surface-400">Receive alerts about new jobs and updates</p>
            </div>
            <button
              onClick={() => setNotifEnabled(!notifEnabled)}
              className={`relative w-12 h-6 rounded-full transition-colors ${notifEnabled ? 'bg-primary-600' : 'bg-surface-600'}`}
            >
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${notifEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-white">Weekly Digest</p>
              <p className="text-xs text-surface-400">Get a weekly summary of your progress</p>
            </div>
            <button
              onClick={() => setWeeklyDigest(!weeklyDigest)}
              className={`relative w-12 h-6 rounded-full transition-colors ${weeklyDigest ? 'bg-primary-600' : 'bg-surface-600'}`}
            >
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${weeklyDigest ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Account */}
      <div className="card">
        <div className="flex items-center gap-2 mb-5">
          <Shield size={18} className="text-primary-400" />
          <h3 className="text-white font-semibold">Account</h3>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-medium text-white">Email</p>
              <p className="text-xs text-surface-400">{user?.email}</p>
            </div>
            <span className="badge-primary">Verified</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-medium text-white">Name</p>
              <p className="text-xs text-surface-400">{profile?.full_name ?? 'Not set'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="card border border-red-500/20">
        <div className="flex items-center gap-2 mb-4">
          <AlertCircle size={18} className="text-red-400" />
          <h3 className="text-red-400 font-semibold">Danger Zone</h3>
        </div>
        <p className="text-sm text-surface-400 mb-4">
          Permanently delete your account and all associated data. This action cannot be undone.
        </p>
        <button
          onClick={deleteAccount}
          disabled={deleting}
          className="btn-danger text-sm"
        >
          {deleting ? <LoadingSpinner size="sm" /> : <Trash2 size={14} />}
          Delete Account
        </button>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button onClick={save} disabled={saving} className="btn-primary">
          {saving ? <LoadingSpinner size="sm" /> : <Save size={16} />}
          Save Settings
        </button>
      </div>
    </div>
  );
};
