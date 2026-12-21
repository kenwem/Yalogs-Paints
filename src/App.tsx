import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth, isFirebaseConfigured } from './firebase';
import { isAdmin } from './constants/siteConfig';
import {
  ADMIN_IDLE_TIMEOUT_MS,
  LAST_ACTIVITY_KEY,
} from './hooks/useIdleTimeout';
import ErrorBoundary from './components/ErrorBoundary';
import Layout from './components/Layout';

// Public Pages
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import PaintCollection from './pages/PaintCollection';
import Products from './pages/Products';
import Testimonials from './pages/Testimonials';
import Contact from './pages/Contact';
import Sitemap from './pages/Sitemap';

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import Appointments from './pages/admin/Appointments';
import AdminProducts from './pages/admin/AdminProducts';
import AdminTestimonials from './pages/admin/AdminTestimonials';
import AdminServices from './pages/admin/AdminServices';
import CommentModeration from './pages/admin/CommentModeration';
import AdminSettings from './pages/admin/AdminSettings';
import AdminMessages from './pages/admin/AdminMessages';
import Orders from './pages/admin/Orders';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(
    Boolean(isFirebaseConfigured && auth)
  );

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      if (currentUser && isAdmin(currentUser.email)) {
        if (!localStorage.getItem(LAST_ACTIVITY_KEY)) {
          localStorage.setItem(LAST_ACTIVITY_KEY, Date.now().toString());
        }
      }
    });
    return () => unsub();
  }, []);

  // Global 30-minute idle tracker when an admin is signed in
  useEffect(() => {
    if (!user || !isAdmin(user.email)) return;

    const recordActivity = () => {
      localStorage.setItem(LAST_ACTIVITY_KEY, Date.now().toString());
    };

    const checkIdleExpiry = async () => {
      const stored = localStorage.getItem(LAST_ACTIVITY_KEY);
      if (!stored) return;
      const elapsed = Date.now() - Number(stored);
      if (elapsed >= ADMIN_IDLE_TIMEOUT_MS) {
        localStorage.removeItem(LAST_ACTIVITY_KEY);
        if (auth) {
          try {
            await signOut(auth);
          } catch {
            // Ignore signOut error
          }
        }
      }
    };

    const events = [
      'mousedown',
      'mousemove',
      'keypress',
      'scroll',
      'touchstart',
      'click',
      'keydown',
    ];
    events.forEach((evt) =>
      window.addEventListener(evt, recordActivity, { passive: true })
    );
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkIdleExpiry();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    const timer = setInterval(checkIdleExpiry, 10000);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, recordActivity));
      document.removeEventListener('visibilitychange', onVisibility);
      clearInterval(timer);
    };
  }, [user]);

  const adminAuthorized = Boolean(user && isAdmin(user.email));

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public Routes */}
          <Route element={<Layout user={user} />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/paint-collection" element={<PaintCollection />} />
            <Route path="/products" element={<Products />} />
            <Route path="/testimonials" element={<Testimonials />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/sitemap" element={<Sitemap />} />
          </Route>

          {/* Admin Auth */}
          <Route path="/admin/login" element={<AdminLogin user={user} />} />

          {/* Protected Admin Routes */}
          <Route
            path="/admin"
            element={
              authLoading ? (
                <div className="min-h-screen flex items-center justify-center bg-stone-100">
                  <div className="w-10 h-10 border-4 border-lime-600 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : adminAuthorized ? (
                <AdminLayout />
              ) : (
                <Navigate to="/admin/login" replace />
              )
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="appointments" element={<Appointments />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="testimonials" element={<AdminTestimonials />} />
            <Route path="services" element={<AdminServices />} />
            <Route path="comments" element={<CommentModeration />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="messages" element={<AdminMessages />} />
            <Route path="orders" element={<Orders />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
