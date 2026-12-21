import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowRight } from 'lucide-react';
import {
  DEFAULT_ACCESSORIES_IMAGE,
  DEFAULT_BUILDING_MATERIALS_IMAGE,
  DEFAULT_EMULSION_IMAGE,
  DEFAULT_EXTERIOR_IMAGE,
  DEFAULT_HERO_IMAGE,
  DEFAULT_INDUSTRIAL_IMAGE,
  DEFAULT_WOOD_IMAGE,
} from '../constants/siteConfig';
import { useSiteSettings } from '../hooks/useSiteSettings';

const CATEGORY_SHOWCASE = [
  {
    category: 'Decorative and Architectural Paints',
    number: '01',
    title: 'Decorative and Architectural Paints',
    description:
      'These are primarily used for painting walls, ceilings and interior or exterior surfaces.',
    items: [
      'Emulsion Paint',
      'Matt Paint',
      'Silk Paint',
      'Satin Paint',
      'Gloss Paint',
      'Textured Paint',
      'P.O.P. Emulsion',
    ],
    image: DEFAULT_EMULSION_IMAGE,
    bgTint: 'bg-[#F5F1E9]',
  },
  {
    category: 'Industrial and Protective Coatings',
    number: '02',
    title: 'Industrial and Protective Coatings',
    description:
      'These are designed to protect surfaces against corrosion, chemicals, abrasion and environmental damage.',
    items: [
      'Epoxy Paints',
      'Anti-Rust Paints',
      'Polyurethane Paints',
      'Floor Coatings',
      'Road Marking Paints',
    ],
    image: DEFAULT_INDUSTRIAL_IMAGE,
    bgTint: 'bg-[#EEF0F2]',
  },
  {
    category: 'Wood Finishes and Coatings',
    number: '03',
    title: 'Wood Finishes and Coatings',
    description:
      'Products used to protect, preserve and enhance wooden surfaces.',
    items: ['Wood Finishes', 'Varnish'],
    image: DEFAULT_WOOD_IMAGE,
    bgTint: 'bg-[#F4EFE8]',
  },
  {
    category: 'Specialised Coatings and Finishes',
    number: '04',
    title: 'Specialised Coatings and Finishes',
    description:
      'Products designed for specific surface treatments and applications.',
    items: ['Flexcote', 'Trowel Finish', 'Textured Finish'],
    image: DEFAULT_EXTERIOR_IMAGE,
    bgTint: 'bg-[#EEF1EE]',
  },
  {
    category: 'Paint Accessories and Thinners',
    number: '05',
    title: 'Paint Accessories and Thinners',
    description:
      'Products used for paint preparation, thinning and application.',
    items: ['Paint Thinner'],
    image: DEFAULT_ACCESSORIES_IMAGE,
    bgTint: 'bg-[#F2EFEA]',
  },
  {
    category: 'Building Materials',
    number: '06',
    title: 'Building Materials',
    description:
      'Quality construction and surface-finishing supplies stocked for homeowners, builders, and commercial contractors.',
    items: ['Various Building Materials'],
    image: DEFAULT_BUILDING_MATERIALS_IMAGE,
    bgTint: 'bg-[#EFECE6]',
  },
];

export default function PaintCollection() {
  const { settings } = useSiteSettings();

  return (
    <div>
      <Helmet>
        <title>Paint Collection | {settings.siteName}</title>
        <meta
          name="description"
          content="Browse YALOGS PAINTS collections across Decorative & Architectural Paints, Industrial & Protective Coatings, Wood Finishes, Specialised Coatings, Paint Accessories & Thinners, and Building Materials."
        />
      </Helmet>

      {/* Editorial Header Banner */}
      <section className="relative bg-stone-950 text-white py-24 overflow-hidden">
        <img
          src={DEFAULT_HERO_IMAGE}
          alt="YALOGS PAINTS architectural collection"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-lime-400">
            Six Core Divisions
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Paint Collection
          </h1>
          <p className="text-stone-300 max-w-2xl mx-auto text-lg">
            Finishes formulated for architectural permanence, industrial
            protection, timber preservation, and complete project supply.
          </p>
        </div>
      </section>

      {/* Premium Category Showcase */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-lime-700">
                Explore By Category
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
                Finishes Formulated for Every Surface
              </h2>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-stone-900 hover:bg-lime-600 text-white font-bold text-sm px-6 py-3.5 rounded-full transition-colors self-start whitespace-nowrap"
            >
              View All Products
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="space-y-10">
            {CATEGORY_SHOWCASE.map((cat, idx) => (
              <div
                key={cat.category}
                className={`${cat.bgTint} rounded-[2.25rem] overflow-hidden border border-stone-200/80 grid grid-cols-1 lg:grid-cols-12 items-stretch`}
              >
                <div
                  className={`lg:col-span-6 ${
                    idx % 2 !== 0 ? 'lg:order-2' : ''
                  }`}
                >
                  <div className="h-72 sm:h-96 lg:h-full w-full overflow-hidden">
                    <img
                      src={cat.image}
                      alt={cat.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>
                </div>

                <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <span className="text-xs font-bold uppercase tracking-widest text-lime-700 tabular-nums">
                      Category {cat.number}
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
                      {cat.title}
                    </h3>
                    <p className="text-stone-700 leading-relaxed text-sm sm:text-base">
                      {cat.description}
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 pt-2 text-sm font-semibold text-stone-800">
                      {cat.items.map((item) => (
                        <li key={item} className="flex items-center gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-lime-600 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <Link
                      to={`/products?category=${encodeURIComponent(cat.category)}`}
                      className="inline-flex items-center gap-2 text-stone-900 hover:text-lime-700 font-extrabold text-sm border-b-2 border-stone-900 hover:border-lime-700 pb-1 transition-colors"
                    >
                      Explore Collection
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-16 bg-stone-900 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to select sizes &amp; order?
            </h2>
            <p className="text-stone-300 text-sm sm:text-base max-w-xl">
              Jump directly to our Products catalog to filter items, view
              pricing, or request a quote via WhatsApp.
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 bg-lime-500 hover:bg-lime-400 text-stone-950 font-extrabold text-sm px-8 py-4 rounded-full transition-colors whitespace-nowrap"
          >
            Shop Products
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
