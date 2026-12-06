import React from 'react';
import { Bell, Film, Tv, Sparkles, X } from 'lucide-react';

export interface NotificationItem {
  id: string;
  type: 'wishlist' | 'season' | 'marvel' | 'announcement';
  title: string;
  message: string;
  time: string;
  unread: boolean;
}

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: '1',
    type: 'wishlist',
    title: 'Wishlist Movie Released',
    message: 'Minions & Monsters from your wishlist is now available to stream in 4K!',
    time: '2 hours ago',
    unread: true,
  },
  {
    id: '2',
    type: 'season',
    title: 'New Season Premiere',
    message: 'Stranger Things Season 5 is officially streaming on Netflix.',
    time: 'Yesterday',
    unread: true,
  },
  {
    id: '3',
    type: 'marvel',
    title: 'Marvel Premiere on Disney+',
    message: 'New Marvel Studios movie Avengers: Doomsday added to streaming lineup!',
    time: '3 days ago',
    unread: false,
  },
  {
    id: '4',
    type: 'announcement',
    title: 'Christopher Nolan Announcement',
    message: 'New Christopher Nolan epic masterpiece announced for upcoming release!',
    time: '5 days ago',
    unread: false,
  },
];

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const NotificationsModal: React.FC<NotificationsModalProps> = ({ isOpen, onClose }) => {
  const [notifications, setNotifications] = React.useState<NotificationItem[]>(DEFAULT_NOTIFICATIONS);

  if (!isOpen) return null;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'wishlist':
        return <Film className="w-4 h-4 text-rose-400" />;
      case 'season':
        return <Tv className="w-4 h-4 text-purple-400" />;
      case 'marvel':
        return <Sparkles className="w-4 h-4 text-amber-400" />;
      default:
        return <Bell className="w-4 h-4 text-blue-400" />;
    }
  };

  return (
    <div className="absolute top-14 right-4 z-[95] w-[90vw] sm:w-[380px] p-4 rounded-2xl bg-card/95 backdrop-blur-xl border border-border shadow-2xl animate-in fade-in zoom-in-95 duration-200">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-border">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-rose-500" />
          <h3 className="font-extrabold text-foreground text-sm">Notifications</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={markAllRead}
            className="text-[11px] font-semibold text-rose-500 hover:text-rose-400 transition-colors"
          >
            Mark all read
          </button>
          <button
            onClick={onClose}
            className="p-1 hover:bg-secondary rounded-lg text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* List */}
      <div className="flex flex-col gap-2.5 max-h-[360px] overflow-y-auto pr-1">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`p-3 rounded-xl border transition-all text-xs flex gap-3 ${
              n.unread
                ? 'bg-rose-500/10 border-rose-500/30'
                : 'bg-secondary/40 border-border/40 text-muted-foreground'
            }`}
          >
            <div className="p-2 rounded-lg bg-background border border-border shrink-0 self-start">
              {getIcon(n.type)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-1 mb-1">
                <span className="font-extrabold text-foreground truncate">{n.title}</span>
                {n.unread && (
                  <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                )}
              </div>
              <p className="text-[11px] leading-relaxed text-muted-foreground mb-1">
                {n.message}
              </p>
              <span className="text-[10px] font-semibold text-muted-foreground/70">
                {n.time}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NotificationsModal;
