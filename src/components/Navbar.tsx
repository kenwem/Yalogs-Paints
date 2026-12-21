import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useSiteSettings } from '../hooks/useSiteSettings';
import BrandWordmark from './BrandWordmark';

const navLinks = [
  {
    label: 'Home',
    to: '/',
    primary: '#5D8226',
    secondary: '#C9B458',
  },
  {
    label: 'About',
    to: '/about',
    primary: '#B84A32',
    secondary: '#E2A07D',
  },
  {
    label: 'Services',
    to: '/services',
    primary: '#1B7A74',
    secondary: '#84B8B0',
  },
  {
    label: 'Paint Collection',
    to: '/paint-collection',
    primary: '#783B63',
    secondary: '#BA88A8',
  },
  {
    label: 'Products',
    to: '/products',
    primary: '#B67B14',
    secondary: '#DFBA6E',
  },
  {
    label: 'Testimonials',
    to: '/testimonials',
    primary: '#274E8A',
    secondary: '#7C9CC9',
  },
  {
    label: 'Contact',
    to: '/contact',
    primary: '#A34828',
    secondary: '#D68E72',
  },
];

function RefinedBrushStroke({
  primary,
  secondary,
  active,
}: {
  primary: string;
  secondary: string;
  active: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute -bottom-1 left-1 right-1 h-2.5 origin-left transition-all duration-300 ease-out ${
        active
          ? 'scale-x-100 opacity-100'
          : 'scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-95'
      }`}
    >
      <svg
        viewBox="0 0 120 14"
        preserveAspectRatio="none"
        className="w-full h-full overflow-visible"
      >
        <path
          d="M2,8 C28,4 58,10 88,6 C103,4 114,7 118,6 C112,10 92,12 64,11 C36,10 16,13 2,8 Z"
          fill={primary}
          opacity="0.92"
        />
        <path
          d="M10,10 C38,8 72,11 108,8"
          stroke={secondary}
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
          opacity="0.85"
        />
      </svg>
    </span>
  );
}

export default function Navbar() {
  const { settings } = useSiteSettings();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (to: string) => {
    if (to === '/') return location.pathname === '/';
    return location.pathname.startsWith(to);
  };

  return (
    <header className="sticky top-0 z-50 h-20 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-[0_1px_12px_rgba(28,25,23,0.04)]">
      {/* Subtle architectural plaster & fine brushstroke whisper along top surface */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="w-full h-full opacity-55"
        >
          <path
            d="M0,14 Q360,4 720,16 T1440,12 L1440,68 Q1080,76 720,66 T0,72 Z"
            fill="#F7F5F0"
          />
          <path
            d="M420,10 C620,2 840,22 1060,12 C1020,24 820,26 560,20 C470,18 430,14 420,10 Z"
            fill="#E7E2D8"
            opacity="0.45"
          />
        </svg>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-4">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 shrink-0"
        >
          <img
            src={settings.logoUrl}
            alt="YALOGS PAINTS"
            referrerPolicy="no-referrer"
            className="h-11 w-11 rounded-full object-cover border border-stone-200 shadow-sm"
          />
          <BrandWordmark variant="light" className="text-lg sm:text-xl lg:text-2xl" />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-2 lg:gap-4"
        >
          {navLinks.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`group relative px-2.5 py-2 text-sm font-semibold tracking-tight transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-stone-950 font-bold'
                    : 'text-stone-700 hover:text-stone-950'
                }`}
              >
                <span className="relative z-10">{item.label}</span>
                <RefinedBrushStroke
                  primary={item.primary}
                  secondary={item.secondary}
                  active={active}
                />
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2.5 rounded-xl text-stone-800 hover:bg-stone-100/80 transition-colors cursor-pointer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="md:hidden relative z-20 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-lg px-4 py-4 space-y-1.5"
          >
            {navLinks.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-colors ${
                    active
                      ? 'bg-stone-100 text-stone-950'
                      : 'text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="flex items-center gap-1" aria-hidden="true">
                    <span
                      className="w-5 h-1.5 rounded-full"
                      style={{ backgroundColor: item.primary }}
                    />
                    <span
                      className="w-2.5 h-1.5 rounded-full"
                      style={{ backgroundColor: item.secondary }}
                    />
                  </span>
                </Link>
              );
            })}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
