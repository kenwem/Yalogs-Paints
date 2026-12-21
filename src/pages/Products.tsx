import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { ArrowRight, MessageCircle, Search } from 'lucide-react';
import { db, isFirebaseConfigured } from '../firebase';
import {
  CONTACT_INFO,
  DEFAULT_HERO_IMAGE,
  DEFAULT_PRODUCT_IMAGE,
  siteId,
} from '../constants/siteConfig';
import { useSiteSettings } from '../hooks/useSiteSettings';
import Pagination from '../components/Pagination';
import ColourStudio, { type SurfaceSelection } from '../components/ColourStudio';
import ColourFinderAndCalculator from '../components/ColourFinderAndCalculator';
import {
  DEFAULT_PRODUCTS,
  PRODUCT_CATEGORIES,
  type ProductItem,
} from '../data/defaultData';
import { parseNumericPrice } from '../utils/dateFormat';

const ITEMS_PER_PAGE = 9;

export default function Products() {
  const { settings } = useSiteSettings();
  const location = useLocation();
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
    const params = new URLSearchParams(location.search);
    const cat = params.get('category');
    if (
      cat &&
      PRODUCT_CATEGORIES.some((c) => c.toLowerCase() === cat.toLowerCase())
    ) {
      setSelectedCategory(
        PRODUCT_CATEGORIES.find((c) => c.toLowerCase() === cat.toLowerCase())!
      );
      setCurrentPage(1);
    }

    if (location.hash) {
      const id = location.hash.slice(1);
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [location.search, location.hash]);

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
        (p.category || '').toLowerCase() === selectedCategory.toLowerCase();
      const searchMatch =
        !term ||
        p.name.toLowerCase().includes(term) ||
        (p.category || '').toLowerCase().includes(term) ||
        (p.shortDescription || '').toLowerCase().includes(term);
      return catMatch && searchMatch;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'price-asc') {
        const pa = getEffectivePrice(a) || Number.POSITIVE_INFINITY;
        const pb = getEffectivePrice(b) || Number.POSITIVE_INFINITY;
        return pa - pb;
      }
      if (sortBy === 'price-desc') {
        return getEffectivePrice(b) - getEffectivePrice(a);
      }
      return (a.position || 0) - (b.position || 0);
    });
  }, [products, search, selectedCategory, sortBy]);

  const totalPages = Math.ceil(filteredAndSorted.length / ITEMS_PER_PAGE);
  const paginatedProducts = filteredAndSorted.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const buildWhatsAppLink = (product: ProductItem) => {
    const isQuote =
      !product.variations?.length &&
      !product.salePrice &&
      product.price === 'Request Quote';
    let text = isQuote
      ? `Hello ${settings.siteName}, I would like to request a quote for: ${product.name}`
      : `Hello ${settings.siteName}, I would like to order: ${product.name}`;
    if (product.variations && product.variations.length > 0) {
      const varLines = product.variations
        .map((v) => `${v.name} (${v.salePrice || v.price})`)
        .join(', ');
      text += ` — Sizes/Prices: ${varLines}`;
    } else if (!isQuote && (product.salePrice || product.price)) {
      text += ` (${product.salePrice || product.price})`;
    }
    return `https://wa.me/${CONTACT_INFO.whatsappNumber}?text=${encodeURIComponent(
      text
    )}`;
  };

  return (
    <div>
      <Helmet>
        <title>Products | {settings.siteName}</title>
        <meta
          name="description"
          content="Shop YALOGS PAINTS formulations, filter by category, order via WhatsApp, and use the Interactive Colour Studio and Paint Quantity Calculator."
        />
      </Helmet>

      {/* Compact Shop Header Banner */}
      <section className="relative bg-stone-950 text-white py-20 overflow-hidden">
        <img
          src={DEFAULT_HERO_IMAGE}
          alt="YALOGS PAINTS product catalog"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-lime-400">
            Direct Order Catalog
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Our Products
          </h1>
          <p className="text-stone-300 max-w-2xl mx-auto text-base sm:text-lg">
            Browse available paints, coatings, thinners, and building materials.
            Filter by category and order directly on WhatsApp.
          </p>
        </div>
      </section>

      {/* Searchable Paint Catalog Grid (Front & Center) */}
      <section id="paint-catalog" className="py-16 bg-stone-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-widest text-lime-700">
                Shop Formulations
              </span>
              <h2 className="text-3xl font-extrabold text-stone-900 tracking-tight">
                All YALOGS PAINTS Products
              </h2>
            </div>
            <Link
              to="/paint-collection"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-lime-700 hover:text-lime-800 whitespace-nowrap"
            >
              Browse Paint Collection Overview
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-stone-200 flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center mb-10">
            <div className="flex flex-wrap gap-2">
              {['All', ...PRODUCT_CATEGORIES].map((cat) => (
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
                    <div className="h-64 bg-stone-100 overflow-hidden border-b border-stone-100">
                      <img
                        src={product.imageUrl || DEFAULT_PRODUCT_IMAGE}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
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
                          ) : product.price === 'Request Quote' ? (
                            <span className="text-sm font-bold uppercase tracking-wider text-stone-500">
                              Contact for Quote
                            </span>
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
                      {!product.variations?.length &&
                      !product.salePrice &&
                      product.price === 'Request Quote'
                        ? 'Request Quote via WhatsApp'
                        : 'Order via WhatsApp'}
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

      {/* Interactive Colour Studio, Colour Finder & Paint Quantity Calculator */}
      <section className="py-20 bg-gradient-to-b from-[#F5F1E9] to-stone-50 border-t border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          <ColourStudio externalScheme={studioScheme} />
          <ColourFinderAndCalculator onApplyToStudio={setStudioScheme} />
        </div>
      </section>
    </div>
  );
}
