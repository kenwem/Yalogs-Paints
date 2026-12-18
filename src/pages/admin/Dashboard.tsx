import { useEffect, useState } from 'react';
import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import {
  Calendar,
  Mail,
  Package,
  Star,
  Trash2,
} from 'lucide-react';
import { db, isFirebaseConfigured } from '../../firebase';
import { siteId } from '../../constants/siteConfig';
import { parseAnyTimestampMs } from '../../utils/dateFormat';

interface ActivityEvent {
  id: string;
  type: 'appointment' | 'message';
  label: string;
  timestampMs: number;
}

const CLEARED_AT_KEY = 'dashboard_cleared_at';

function formatRelativeTime(tsMs: number): string {
  if (!tsMs) return 'Recently';
  const diffSec = Math.max(0, Math.floor((Date.now() - tsMs) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

export default function Dashboard() {
  const [pendingAppointments, setPendingAppointments] = useState(0);
  const [activeProducts, setActiveProducts] = useState(0);
  const [testimonialsCount, setTestimonialsCount] = useState(0);

  const [apptEvents, setApptEvents] = useState<ActivityEvent[]>([]);
  const [msgEvents, setMsgEvents] = useState<ActivityEvent[]>([]);
  const [clearedAt, setClearedAt] = useState<number>(() => {
    const val = localStorage.getItem(CLEARED_AT_KEY);
    return val ? Number(val) : 0;
  });

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;

    const unsubAppts = onSnapshot(
      collection(db, 'sites', siteId, 'appointments'),
      (snap) => {
        const pending = snap.docs.filter(
          (d) => d.data().status === 'Pending'
        ).length;
        setPendingAppointments(pending);
      },
      () => {}
    );

    const unsubProds = onSnapshot(
      collection(db, 'sites', siteId, 'products'),
      (snap) => setActiveProducts(snap.size),
      () => {}
    );

    const unsubTest = onSnapshot(
      collection(db, 'sites', siteId, 'testimonials'),
      (snap) => setTestimonialsCount(snap.size),
      () => {}
    );

    // Recent activity listeners with index fallback
    let unsubApptAct: () => void = () => {};
    try {
      const aq = query(
        collection(db, 'sites', siteId, 'appointments'),
        orderBy('createdAt', 'desc'),
        limit(5)
      );
      unsubApptAct = onSnapshot(
        aq,
        (snap) => {
          setApptEvents(
            snap.docs.map((d) => {
              const data = d.data();
              return {
                id: `appt-${d.id}`,
                type: 'appointment',
                label: `Appointment requested by ${data.name || 'Client'}`,
                timestampMs:
                  parseAnyTimestampMs(data.createdAt) ||
                  parseAnyTimestampMs(data.date),
              };
            })
          );
        },
        () => {
          onSnapshot(
            collection(db!, 'sites', siteId, 'appointments'),
            (snap) => {
              setApptEvents(
                snap.docs.slice(0, 5).map((d) => {
                  const data = d.data();
                  return {
                    id: `appt-${d.id}`,
                    type: 'appointment',
                    label: `Appointment requested by ${data.name || 'Client'}`,
                    timestampMs:
                      parseAnyTimestampMs(data.createdAt) ||
                      parseAnyTimestampMs(data.date),
                  };
                })
              );
            }
          );
        }
      );
    } catch {
      // Fallback handled above
    }

    let unsubMsgAct: () => void = () => {};
    try {
      const mq = query(
        collection(db, 'sites', siteId, 'messages'),
        orderBy('createdAt', 'desc'),
        limit(5)
      );
      unsubMsgAct = onSnapshot(
        mq,
        (snap) => {
          setMsgEvents(
            snap.docs.map((d) => {
              const data = d.data();
              return {
                id: `msg-${d.id}`,
                type: 'message',
                label: `New message from ${data.name || 'Visitor'}`,
                timestampMs:
                  parseAnyTimestampMs(data.createdAt) ||
                  parseAnyTimestampMs(data.date),
              };
            })
          );
        },
        () => {}
      );
    } catch {
      // Ignore
    }

    return () => {
      unsubAppts();
      unsubProds();
      unsubTest();
      unsubApptAct();
      unsubMsgAct();
    };
  }, []);

  const mergedActivity = [...apptEvents, ...msgEvents]
    .filter((item) => item.timestampMs > clearedAt)
    .sort((a, b) => b.timestampMs - a.timestampMs)
    .slice(0, 8);

  const handleClearAll = () => {
    const now = Date.now();
    localStorage.setItem(CLEARED_AT_KEY, now.toString());
    setClearedAt(now);
  };

  const metrics = [
    {
      label: 'Pending Appointments',
      value: pendingAppointments,
      icon: Calendar,
      color: 'bg-blue-500',
    },
    {
      label: 'Active Products',
      value: activeProducts,
      icon: Package,
      color: 'bg-indigo-500',
    },
    {
      label: 'Testimonials',
      value: testimonialsCount,
      icon: Star,
      color: 'bg-amber-500',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {metrics.map((m) => {
          const IconComp = m.icon;
          return (
            <div
              key={m.label}
              className="bg-white rounded-2xl p-6 shadow-sm border border-stone-200 flex items-center gap-5"
            >
              <div
                className={`w-14 h-14 rounded-2xl ${m.color} text-white flex items-center justify-center shrink-0 shadow-md`}
              >
                <IconComp className="w-7 h-7" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  {m.label}
                </p>
                <p className="text-3xl font-extrabold text-stone-900 mt-1 tabular-nums">
                  {m.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Recent Activity Feed */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-stone-100 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-stone-900">
            Recent Activity
          </h2>
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-500 hover:text-red-600 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear All
          </button>
        </div>

        {mergedActivity.length === 0 ? (
          <div className="p-10 text-center text-sm text-stone-500">
            No recent activity to display.
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {mergedActivity.map((item) => (
              <div
                key={item.id}
                className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-stone-50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      item.type === 'appointment'
                        ? 'bg-blue-100 text-blue-600'
                        : 'bg-lime-100 text-lime-700'
                    }`}
                  >
                    {item.type === 'appointment' ? (
                      <Calendar className="w-4 h-4" />
                    ) : (
                      <Mail className="w-4 h-4" />
                    )}
                  </div>
                  <p className="text-sm font-medium text-stone-800 truncate">
                    {item.label}
                  </p>
                </div>
                <span className="text-xs font-semibold text-stone-400 shrink-0 tabular-nums">
                  {formatRelativeTime(item.timestampMs)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
