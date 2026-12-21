import { Link } from 'react-router-dom';
import { ArrowRight, Mail, MapPin } from 'lucide-react';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { CONTACT_INFO } from '../constants/siteConfig';
import BrandWordmark from './BrandWordmark';

const quickLinks = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Our Services', to: '/services' },
  { label: 'Paint Collection', to: '/paint-collection' },
  { label: 'Products', to: '/products' },
  { label: 'Testimonials', to: '/testimonials' },
  { label: 'Contact', to: '/contact' },
];

const staticServices = [
  'Architectural Colour Consultation',
  'Exterior Weather-Shield Coating',
  'Decorative Venetian & Texcote',
  'Industrial Epoxy Floor Systems',
  'Custom Computerised Tinting',
  'Surface Prep & Damp Remediation',
];

export default function Footer() {
  const { settings } = useSiteSettings();

  const renderCopyright = () => {
    const text = settings.copyrightText || '© 2026 YALOGS PAINTS Center. All rights reserved.';
    const idx = text.indexOf('Center');
    if (idx === -1) {
      return (
        <span>
          {text}{' '}
          <Link
            to="/admin"
            className="text-stone-500 hover:text-lime-400 transition-colors ml-1"
            title="Admin Portal"
          >
            Center
          </Link>
        </span>
      );
    }
    const before = text.slice(0, idx);
    const after = text.slice(idx + 'Center'.length);
    return (
      <span>
        {before}
        <Link
          to="/admin"
          className="hover:text-lime-400 transition-colors"
          title="Admin Portal"
        >
          Center
        </Link>
        {after}
      </span>
    );
  };

  return (
    <footer className="bg-stone-900 text-stone-300 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-stone-800">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={settings.logoUrl}
                alt="YALOGS PAINTS"
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded-full object-cover border border-stone-700"
              />
              <BrandWordmark variant="dark" className="text-lg" />
            </div>
            <p className="text-sm text-stone-400 leading-relaxed">
              Formulating high-opacity emulsions, weather-resistant exterior
              coatings, and designer decorative finishes built for lasting
              architectural brilliance.
            </p>
            <a
              href={CONTACT_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-lime-400 hover:text-lime-300 transition-colors"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-5 h-5"
                aria-hidden="true"
              >
                <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.438-.531.078-1.203.109-1.938-.125-.453-.141-1.031-.328-1.766-.656-3.109-1.344-5.141-4.469-5.297-4.672-.156-.203-1.266-1.688-1.266-3.219s.797-2.281 1.078-2.594c.281-.313.625-.391.828-.391.203 0 .406.016.594.016.188 0 .453-.078.703.531.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.297.5-.156.172-.313.391-.453.516-.156.156-.313.328-.141.641.172.313.781 1.281 1.672 2.078 1.156 1.031 2.125 1.344 2.438 1.5.313.156.484.125.672-.078.188-.203.781-.906.984-1.219.203-.313.406-.266.688-.156.281.109 1.797.844 2.109 1 .313.156.516.234.594.359.078.125.078.734-.172 1.438z" />
              </svg>
              Chat on WhatsApp
            </a>
          </div>

          <div>
            <h4 className="text-white font-bold text-base mb-5">Quick Links</h4>
            <ul className="space-y-3 text-sm">
              {quickLinks.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-2 text-stone-400 hover:text-white transition-colors"
                  >
                    <ArrowRight className="w-3.5 h-3.5 text-lime-500" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-base mb-5">Our Services</h4>
            <ul className="space-y-3 text-sm text-stone-400">
              {staticServices.map((service) => (
                <li key={service} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-lime-500 mt-2 shrink-0" />
                  <span>{service}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-base mb-5">Contact Us</h4>
            <ul className="space-y-4 text-sm text-stone-400">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-lime-500 mt-1 shrink-0" />
                <div className="space-y-1">
                  <p className="text-white font-semibold text-xs uppercase tracking-wider">
                    {CONTACT_INFO.headOfficeTitle}
                  </p>
                  <p className="leading-snug">{CONTACT_INFO.headOffice}</p>
                  <div className="flex flex-wrap gap-x-3 gap-y-0.5 pt-0.5 tabular-nums">
                    {CONTACT_INFO.headOfficePhones.map((num) => (
                      <a
                        key={num}
                        href={`tel:${num.replace(/\s+/g, '')}`}
                        className="hover:text-white transition-colors"
                      >
                        {num}
                      </a>
                    ))}
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-lime-500 mt-1 shrink-0" />
                <div className="space-y-1">
                  <p className="text-white font-semibold text-xs uppercase tracking-wider">
                    {CONTACT_INFO.branchOfficeTitle}
                  </p>
                  <p className="leading-snug">{CONTACT_INFO.branchOffice}</p>
                  <div className="flex flex-wrap gap-x-3 gap-y-0.5 pt-0.5 tabular-nums">
                    {CONTACT_INFO.branchOfficePhones.map((num) => (
                      <a
                        key={num}
                        href={`tel:${num.replace(/\s+/g, '')}`}
                        className="hover:text-white transition-colors"
                      >
                        {num}
                      </a>
                    ))}
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-lime-500 mt-1 shrink-0" />
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {CONTACT_INFO.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <div>{renderCopyright()}</div>
          <div className="flex items-center gap-4">
            <span>Est. 1998 | Architectural &amp; Industrial Coatings</span>
            <span aria-hidden="true">·</span>
            <Link to="/sitemap" className="hover:text-lime-400 transition-colors">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
