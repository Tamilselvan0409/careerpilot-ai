import React, { useState, useEffect } from 'react';
import { Bell, Check, CheckCheck, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import type { Notification } from '../../lib/types';

export const NotificationsPage: React.FC = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadNotifications(); }, [user]);

  const loadNotifications = async () => {
    if (!user) return;
    const { data } = await supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
    setNotifications(data ?? []);
    setLoading(false);
  };

  const markRead = async (id: string) => {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  const markAllRead = async () => {
    if (!user) return;
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', user.id);
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
  };

  const del = async (id: string) => {
    await supabase.from('notifications').delete().eq('id', id);
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const typeColors: Record<string, string> = {
    info: 'badge-info', success: 'badge-success', warning: 'badge-warning', error: 'badge-danger',
  };

  const unread = notifications.filter(n => !n.is_read).length;

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-white font-bold text-lg">Notifications</h3>
          {unread > 0 && <span className="badge-danger text-xs">{unread} unread</span>}
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} className="btn-ghost text-xs py-1.5 px-3">
            <CheckCheck size={12} /> Mark All Read
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}
        </div>
      ) : notifications.length === 0 ? (
        <div className="card text-center py-16">
          <Bell size={48} className="text-surface-600 mx-auto mb-4" />
          <h3 className="text-white font-bold text-xl mb-2">All Caught Up!</h3>
          <p className="text-surface-400">No notifications at the moment</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div key={n.id} className={`card transition-all group ${!n.is_read ? 'border-primary-500/30 bg-primary-500/5' : ''}`}>
              <div className="flex items-start gap-3">
                {!n.is_read && <div className="w-2 h-2 rounded-full bg-primary-400 mt-1.5 shrink-0" />}
                {n.is_read && <div className="w-2 h-2 rounded-full bg-transparent mt-1.5 shrink-0" />}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-white font-medium text-sm">{n.title}</p>
                    <span className={`${typeColors[n.type] ?? 'badge-info'} text-xs`}>{n.type}</span>
                  </div>
                  {n.message && <p className="text-surface-400 text-xs">{n.message}</p>}
                  <p className="text-surface-500 text-xs mt-1">{new Date(n.created_at).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {!n.is_read && (
                    <button onClick={() => markRead(n.id)} className="p-1.5 text-surface-400 hover:text-accent-400 hover:bg-accent-500/10 rounded-lg transition-all">
                      <Check size={12} />
                    </button>
                  )}
                  <button onClick={() => del(n.id)} className="p-1.5 text-surface-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all">
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
