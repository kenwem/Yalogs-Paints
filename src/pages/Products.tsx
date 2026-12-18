import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { ArrowRight, MessageCircle, Search } from 'lucide-react';
import { db, isFirebaseConfigured } from '../firebase';
import {
  CONTACT_INFO,
  DEFAULT_BANNER_IMAGE,
  DEFAULT_EMULSION_IMAGE,
  DEFAULT_EXTERIOR_IMAGE,
  DEFAULT_GLOSS_IMAGE,
  DEFAULT_HERO_IMAGE,
  DEFAULT_PRODUCT_IMAGE,
  siteId,
} from '../constants/siteConfig';
import { useSiteSettings } from '../hooks/useSiteSettings';
import Pagination from '../components/Pagination';
import ColourStudio, { type SurfaceSelection } from '../components/ColourStudio';
import ColourFinderAndCalculator from '../components/ColourFinderAndCalculator';
import { DEFAULT_PRODUCTS, type ProductItem } from '../data/defaultData';
import { parseNumericPrice } from '../utils/dateFormat';

const ITEMS_PER_PAGE = 6;

const CATEGORY_SHOWCASE = [
  {
    category: 'Emulsion Paints',
    eyebrow: 'Interior Living & Ceilings',
    title: 'Emulsion Paints',
    subtitle: 'Velvet Silk & Pure Matte Luxury Emulsions',
    description:
      'Ultra-washable, low-VOC mineral pigment formulations delivering dense two-coat opacity, smooth roller flow, and luminous calm across bedrooms, lounges, and galleries.',
    highlights: ['12 m²/L Coverage', 'Low-Odour Formula', '4L & 20L Drums'],
    image: DEFAULT_EMULSION_IMAGE,
    bgTint: 'bg-[#F5F1E9]',
  },
  {
    category: 'Gloss Paints',
    eyebrow: 'Millwork, Doors & Metal',
    title: 'Gloss Paints',
    subtitle: 'Mirror-Shine Alkyd Wood & Metal Enamels',
    description:
      'High-build architectural lacquers and gloss enamels engineered for timber doors, wrought-iron gates, balustrades, and trim with crisp specular reflection.',
    highlights: ['14 m²/L Coverage', 'Scratch Resistant', '1L & 4L Tins'],
    image: DEFAULT_GLOSS_IMAGE,
    bgTint: 'bg-[#EEF1EE]',
  },
  {
    category: 'Exterior & Texcote',
    eyebrow: 'Facades & Textured Walls',
    title: 'WeatherShield & Texcote',
    subtitle: 'All-Climate Elastomeric & Quartz Coatings',
    description:
      'UV-stabilized exterior satin and natural marble-grit Texcote finishes built to repel driving rain, prevent fungal streaks, and protect masonry for over a decade.',
    highlights: ['10+ Yr Fade Lock', 'Anti-Algae Shield', '20L Drums'],
    image: DEFAULT_EXTERIOR_IMAGE,
    bgTint: 'bg-[#F2EFEA]',
  },
  {
    category: 'Primers & Sealers',
    eyebrow: 'Substrate Preparation',
    title: 'Primers & Sealers',
    subtitle: 'Alkali-Resistant Masonry & Timber Bonding',
    description:
      'Deep-penetrating primers that neutralize fresh cement alkalinity, lock dusty plaster, and maximize adhesion and true colour depth of every topcoat.',
    highlights: ['Alkali Lock', 'Damp Barrier', '4L & 20L Drums'],
    image: DEFAULT_BANNER_IMAGE,
    bgTint: 'bg-[#EFECE6]',
  },
];

export default function Products() {
  const { settings } = useSiteSettings();
  const [products, setProducts] = useState<ProductItem[]>(DEFAULT_PRODUCTS);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState<
    'position' | 'name' | 'price-asc' | 'price-desc'
  >('position');
  const [currentPage, setCurrentPage] = useState(1);
  const [studioScheme, setStudioScheme] =
    useState<Partial<SurfaceSelection> | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;
    const q = query(
      collection(db, 'sites', siteId, 'products'),
      orderBy('position', 'asc')
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (!snap.empty) {
          setProducts(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<ProductItem, 'id'>),
            }))
          );
        } else {
          setProducts(DEFAULT_PRODUCTS);
        }
      },
      (err) => console.warn('Products listener error:', err.message)
    );
    return () => unsub();
  }, []);

  const getEffectivePrice = (p: ProductItem): number => {
    if (p.variations && p.variations.length > 0) {
      const first = p.variations[0];
      return parseNumericPrice(first.salePrice || first.price);
    }
    return parseNumericPrice(p.salePrice || p.price);
  };

  const filteredAndSorted = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filtered = products.filter((p) => {
      const catMatch =
        selectedCategory === 'All' ||
        (p.category || '').toLowerCase() === selectedCategory.toLowerCase() ||
        p.name.toLowerCase().includes(selectedCategory.split(' ')[0].toLowerCase());
      const searchMatch =
        !term ||
        p.name.toLowerCase().includes(term) ||
        (p.shortDescription || '').toLowerCase().includes(term);
      return catMatch && searchMatch;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'price-asc')
        return getEffectivePrice(a) - getEffectivePrice(b);
      if (sortBy === 'price-desc')
        return getEffectivePrice(b) - getEffectivePrice(a);
      return (a.position || 0) - (b.position || 0);
    });
  }, [products, search, selectedCategory, sortBy]);

  const totalPages = Math.ceil(filteredAndSorted.length / ITEMS_PER_PAGE);
  const paginatedProducts = filteredAndSorted.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleExploreCollection = (category: string) => {
    setSelectedCategory(category);
    setCurrentPage(1);
    const el = document.getElementById('paint-catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const buildWhatsAppLink = (product: ProductItem) => {
    let text = `Hello ${settings.siteName}, I would like to order: ${product.name}`;
    if (product.variations && product.variations.length > 0) {
      const varLines = product.variations
        .map((v) => `${v.name} (${v.salePrice || v.price})`)
        .join(', ');
      text += ` — Sizes/Prices: ${varLines}`;
    } else if (product.salePrice || product.price) {
      text += ` (${product.salePrice || product.price})`;
    }
    return `https://wa.me/${CONTACT_INFO.whatsappNumber}?text=${encodeURIComponent(
      text
    )}`;
  };

  return (
    <div>
      <Helmet>
        <title>Paints &amp; Colour Studio | {settings.siteName}</title>
        <meta
          name="description"
          content="Explore YALOGS PAINTS Emulsion, Gloss, WeatherShield Exterior, and Primers, test colours in the Interactive Colour Studio, and calculate paint quantities."
        />
      </Helmet>

      {/* Editorial Header Banner */}
      <section className="relative bg-stone-950 text-white py-24 overflow-hidden">
        <img
          src={DEFAULT_HERO_IMAGE}
          alt="YALOGS PAINTS architectural finishes"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-lime-400">
            Architectural Coatings &amp; Colour Lab
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Discover Our Paints
          </h1>
          <p className="text-stone-300 max-w-2xl mx-auto text-lg">
            Signature paint collections, interactive room colour visualization,
            and precision volume estimation.
          </p>
        </div>
      </section>

      {/* C. Premium Paint Product Presentation (Editorial Category Showcase) */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-lime-700">
              Paint Collections
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
              Finishes Formulated for Architectural Permanence
            </h2>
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
                    <span className="text-xs font-bold uppercase tracking-widest text-lime-700">
                      {cat.eyebrow}
                    </span>
                    <div>
                      <h3 className="text-3xl font-extrabold text-stone-900 tracking-tight">
                        {cat.title}
                      </h3>
                      <p className="text-sm font-semibold text-stone-600 mt-1">
                        {cat.subtitle}
                      </p>
                    </div>
                    <p className="text-stone-700 leading-relaxed text-sm sm:text-base">
                      {cat.description}
                    </p>
                    <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs font-bold text-stone-700">
                      {cat.highlights.map((h, i) => (
                        <span key={h} className="inline-flex items-center gap-2">
                          {i > 0 && (
                            <span className="text-stone-400" aria-hidden="true">
                              ·
                            </span>
                          )}
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => handleExploreCollection(cat.category)}
                      className="inline-flex items-center gap-2 text-stone-900 hover:text-lime-700 font-extrabold text-sm border-b-2 border-stone-900 hover:border-lime-700 pb-1 transition-colors cursor-pointer"
                    >
                      Explore Collection
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Smooth Transition into Interactive Colour Studio */}
      <section className="py-20 bg-gradient-to-b from-[#F5F1E9] to-stone-50 border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          <ColourStudio externalScheme={studioScheme} />
          <ColourFinderAndCalculator onApplyToStudio={setStudioScheme} />
        </div>
      </section>

      {/* Full Searchable Paint Catalog Grid */}
      <section id="paint-catalog" className="py-20 bg-stone-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-lime-700">
              Direct Order Catalog
            </span>
            <h2 className="text-3xl font-extrabold text-stone-900 tracking-tight">
              All YALOGS PAINTS Formulations
            </h2>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-stone-200 flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center mb-10">
            <div className="flex flex-wrap gap-2">
              {[
                'All',
                'Emulsion Paints',
                'Gloss Paints',
                'Exterior & Texcote',
                'Primers & Sealers',
              ].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setCurrentPage(1);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-stone-900 text-white'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search products..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-lime-500"
                />
              </div>

              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(
                    e.target.value as
                      | 'position'
                      | 'name'
                      | 'price-asc'
                      | 'price-desc'
                  );
                  setCurrentPage(1);
                }}
                className="rounded-xl border border-stone-200 px-4 py-2 text-sm font-medium text-stone-700 bg-white focus:outline-none focus:ring-2 focus:ring-lime-500"
              >
                <option value="position">Default Order</option>
                <option value="name">Name (A-Z)</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {paginatedProducts.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 space-y-3">
              <p className="text-stone-600 font-medium">
                No paint products match your filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearch('');
                }}
                className="text-xs font-bold text-lime-700 hover:underline cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {paginatedProducts.map((product) => (
                <div
                  key={product.id}
                  className="group bg-white rounded-3xl border border-stone-200/80 shadow-sm hover:shadow-xl transition-all overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="h-72 bg-stone-50 overflow-hidden flex items-center justify-center border-b border-stone-100">
                      <img
                        src={product.imageUrl || DEFAULT_PRODUCT_IMAGE}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    <div className="p-7 space-y-3">
                      {product.category && (
                        <p className="text-[11px] font-bold uppercase tracking-wider text-lime-700">
                          {product.category}
                        </p>
                      )}
                      <h3 className="text-xl font-bold text-stone-900">
                        {product.name}
                      </h3>
                      <p className="text-sm text-stone-600 line-clamp-3 leading-relaxed">
                        {product.shortDescription}
                      </p>

                      {product.variations && product.variations.length > 0 ? (
                        <div className="pt-2 space-y-1.5 border-t border-stone-100">
                          {product.variations.map((v, vIdx) => (
                            <div
                              key={vIdx}
                              className="flex items-center justify-between text-sm tabular-nums"
                            >
                              <span className="font-semibold text-stone-700">
                                {v.name}:
                              </span>
                              <div className="flex items-center gap-2">
                                {v.salePrice ? (
                                  <>
                                    <span className="text-xs text-stone-400 line-through">
                                      {v.price}
                                    </span>
                                    <span className="font-bold text-red-600">
                                      {v.salePrice}
                                    </span>
                                  </>
                                ) : (
                                  <span className="font-bold text-lime-600">
                                    {v.price}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="pt-2 flex items-baseline gap-2.5 tabular-nums">
                          {product.salePrice ? (
                            <>
                              <span className="text-2xl font-extrabold text-lime-600">
                                {product.salePrice}
                              </span>
                              <span className="text-sm text-stone-400 line-through">
                                {product.price}
                              </span>
                            </>
                          ) : (
                            <span className="text-2xl font-extrabold text-lime-600">
                              {product.price}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-7 pb-7">
                    <a
                      href={buildWhatsAppLink(product)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 bg-stone-900 hover:bg-lime-600 text-white font-bold py-3.5 px-6 rounded-full transition-colors text-sm"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Order via WhatsApp
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      </section>
    </div>
  );
}
