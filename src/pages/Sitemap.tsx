import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Globe, Lock } from 'lucide-react';
import { useSiteSettings } from '../hooks/useSiteSettings';

const publicRoutes = [
  { path: '/', title: 'Home', desc: 'Main showcase, services overview, and reviews' },
  { path: '/about', title: 'About Us', desc: 'Brand legacy, founder bio, quick facts & projects' },
  { path: '/services', title: 'Our Services', desc: 'Coatings services and consultation booking modal' },
  { path: '/paint-collection', title: 'Paint Collection', desc: 'Editorial overview of all 6 paint and coating categories' },
  { path: '/products', title: 'Products Catalog', desc: 'Searchable paint products with ordering & Colour Studio' },
  { path: '/testimonials', title: 'Testimonials', desc: 'Verified client and architect reviews' },
  { path: '/contact', title: 'Contact & Locations', desc: 'Enquiry form, phone number & showroom address' },
];

const adminRoutes = [
  { path: '/admin/login', title: 'Admin Login', desc: 'Secure authentication & password recovery' },
  { path: '/admin', title: 'Admin Dashboard', desc: 'Live metrics and real-time activity feed' },
  { path: '/admin/appointments', title: 'Appointments', desc: 'Manage consultation requests & schedules' },
  { path: '/admin/products', title: 'Products CMS', desc: 'Manage paint products, variations & pricing' },
  { path: '/admin/testimonials', title: 'Testimonials CMS', desc: 'Curate client and architect testimonials' },
  { path: '/admin/services', title: 'Services CMS', desc: 'Manage services and restore original defaults' },
  { path: '/admin/comments', title: 'Comment Moderation', desc: 'Approve or delete user comments & replies' },
  { path: '/admin/settings', title: 'Site Settings', desc: 'Configure brand identity, images, and quick facts' },
  { path: '/admin/messages', title: 'Messages', desc: 'Read and manage incoming contact enquiries' },
  { path: '/admin/orders', title: 'Orders', desc: 'Track paint product orders and fulfillment status' },
];

export default function Sitemap() {
  const { settings } = useSiteSettings();

  return (
    <div>
      <Helmet>
        <title>Sitemap | {settings.siteName}</title>
      </Helmet>

      <section className="bg-stone-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-lime-400">
            Site Architecture
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight">Sitemap</h1>
          <p className="text-stone-300 max-w-xl mx-auto">
            Complete route directory for the {settings.siteName} public website
            and management portal.
          </p>
        </div>
      </section>

      <section className="py-16 bg-stone-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Public Website Card */}
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-stone-100 shadow-sm space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-stone-100">
              <div className="w-10 h-10 rounded-xl bg-lime-100 text-lime-700 flex items-center justify-center">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-stone-900">
                  Public Website
                </h2>
                <p className="text-xs text-stone-500">
                  Customer-facing storefront &amp; service routes
                </p>
              </div>
            </div>

            <div className="space-y-4 border-l-2 border-lime-200 pl-5">
              {publicRoutes.map((route) => (
                <Link
                  key={route.path}
                  to={route.path}
                  className="group flex items-center justify-between gap-4 p-3 rounded-2xl hover:bg-lime-50 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-stone-900 text-sm">
                        {route.title}
                      </span>
                      <span className="text-xs font-mono text-lime-700">
                        {route.path}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 mt-0.5">{route.desc}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-lime-600 shrink-0" />
                </Link>
              ))}
            </div>
          </div>

          {/* Admin Portal Card */}
          <div className="bg-stone-900 text-white rounded-3xl p-8 sm:p-10 shadow-xl space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-stone-800">
              <div className="w-10 h-10 rounded-xl bg-lime-500 text-stone-950 flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold">Admin Portal</h2>
                <p className="text-xs text-stone-400">
                  Protected CMS, moderation &amp; order management
                </p>
              </div>
            </div>

            <div className="space-y-3 border-l-2 border-stone-700 pl-5">
              {adminRoutes.map((route) => (
                <Link
                  key={route.path}
                  to={route.path}
                  className="group flex items-center justify-between gap-4 p-3 rounded-2xl hover:bg-stone-800 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-sm">
                        {route.title}
                      </span>
                      <span className="text-xs font-mono text-lime-400">
                        {route.path}
                      </span>
                    </div>
                    <p className="text-xs text-stone-400 mt-0.5">{route.desc}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-stone-500 group-hover:text-lime-400 shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
