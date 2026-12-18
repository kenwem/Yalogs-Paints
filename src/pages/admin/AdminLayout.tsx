import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import {
  ArrowLeft,
  Calendar,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Settings,
  Star,
  Wrench,
  X,
} from 'lucide-react';
import { auth } from '../../firebase';
import { LAST_ACTIVITY_KEY, useIdleTimeout } from '../../hooks/useIdleTimeout';

const adminNavItems = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, exact: true },
  { label: 'Appointments', to: '/admin/appointments', icon: Calendar },
  { label: 'Products', to: '/admin/products', icon: Package },
  { label: 'Testimonials', to: '/admin/testimonials', icon: Star },
  { label: 'Services', to: '/admin/services', icon: Wrench },
  { label: 'Comments', to: '/admin/comments', icon: MessageSquare },
  { label: 'Site Settings', to: '/admin/settings', icon: Settings },
];

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { minutes, seconds, isExpiringSoon } = useIdleTimeout(true);

  const activeNav = adminNavItems.find((item) =>
    item.exact
      ? location.pathname === item.to
      : location.pathname.startsWith(item.to)
  );

  const pageTitle =
    activeNav?.label ||
    (location.pathname.startsWith('/admin/messages')
      ? 'Messages'
      : location.pathname.startsWith('/admin/orders')
      ? 'Orders'
      : 'Admin Portal');

  const handleLogout = async () => {
    localStorage.removeItem(LAST_ACTIVITY_KEY);
    if (auth) {
      await signOut(auth);
    }
    navigate('/admin/login', { replace: true });
  };

  const pad = (n: number) => String(n).padStart(2, '0');

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-stone-900 text-stone-300">
      <div className="p-6 border-b border-stone-800 space-y-3">
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-tight">
            Yalogs Admin
          </h2>
          <p className="text-xs text-lime-400 font-semibold">
            Management Portal
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Site
        </Link>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {adminNavItems.map((item) => {
          const IconComp = item.icon;
          const active = item.exact
            ? location.pathname === item.to
            : location.pathname.startsWith(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                active
                  ? 'bg-lime-500 text-stone-950 shadow-md'
                  : 'text-stone-300 hover:bg-stone-800 hover:text-white'
              }`}
            >
              <IconComp className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-stone-800">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-400 hover:bg-stone-800 hover:text-red-300 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-screen bg-stone-100 flex overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-full">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-stone-950/60"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 w-64 h-full">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-white p-1"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-stone-200 px-6 py-4 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-stone-600 hover:bg-stone-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-extrabold text-stone-900 tracking-tight">
              {pageTitle}
            </h1>
          </div>

          <div
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tabular-nums border ${
              isExpiringSoon
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-stone-50 border-stone-200 text-stone-700'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isExpiringSoon ? 'bg-red-500' : 'bg-green-500'
              }`}
            />
            {isExpiringSoon
              ? `SECURITY TIMEOUT: ${pad(minutes)}:${pad(seconds)}`
              : `Session expires: ${pad(minutes)}:${pad(seconds)}`}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
