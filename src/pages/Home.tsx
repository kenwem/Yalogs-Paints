import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ArrowRight,
  Award,
  Building2,
  Droplets,
  Factory,
  Heart,
  Layers,
  Leaf,
  Palette,
  Quote,
  ShieldCheck,
  Star,
  Trees,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useSiteSettings } from '../hooks/useSiteSettings';
import {
  BRAND_ESTABLISHED,
  DEFAULT_ACCESSORIES_IMAGE,
  DEFAULT_BANNER_IMAGE,
  DEFAULT_BUILDING_MATERIALS_IMAGE,
  DEFAULT_EMULSION_IMAGE,
  DEFAULT_EXTERIOR_IMAGE,
  DEFAULT_INDUSTRIAL_IMAGE,
  DEFAULT_WOOD_IMAGE,
  FOUNDER_NAME,
} from '../constants/siteConfig';
import { DEFAULT_TESTIMONIALS } from '../data/defaultData';
import BeforeAfterRoom from '../components/BeforeAfterRoom';

const featuredCollections = [
  {
    title: 'Decorative and Architectural Paints',
    description:
      'Emulsion, Matt, Silk, Satin, Gloss, Textured Paint, and P.O.P. Emulsion for walls, ceilings, and interior or exterior surfaces.',
    image: DEFAULT_EMULSION_IMAGE,
    icon: Palette,
  },
  {
    title: 'Industrial and Protective Coatings',
    description:
      'Epoxy, Anti-Rust, Polyurethane, Floor Coatings, and Road Marking Paints engineered against corrosion, chemicals, and abrasion.',
    image: DEFAULT_INDUSTRIAL_IMAGE,
    icon: Factory,
  },
  {
    title: 'Wood Finishes and Coatings',
    description:
      'Protective Wood Finishes and Varnish designed to preserve, seal, and enrich the natural grain of wooden surfaces.',
    image: DEFAULT_WOOD_IMAGE,
    icon: Trees,
  },
  {
    title: 'Specialised Coatings and Finishes',
    description:
      'Flexcote, Trowel Finish, and Textured Finish crafted for specific architectural surface treatments and applications.',
    image: DEFAULT_EXTERIOR_IMAGE,
    icon: Layers,
  },
  {
    title: 'Paint Accessories and Thinners',
    description:
      'Quality Paint Thinner and essential preparation products for thinning, degreasing, and smooth application.',
    image: DEFAULT_ACCESSORIES_IMAGE,
    icon: Droplets,
  },
  {
    title: 'Building Materials',
    description:
      'Various Building Materials supplied directly for residential builds, renovations, and contractor projects.',
    image: DEFAULT_BUILDING_MATERIALS_IMAGE,
    icon: Building2,
  },
];

export default function Home() {
  const { settings } = useSiteSettings();
  const titleLines = (
    settings.heroTitle || 'COLOUR YOUR WORLD.<br/>DEFINE YOUR SPACE.'
  ).split(/<br\s*\/?>/i);

  return (
    <div>
      <Helmet>
        <title>{settings.siteName} | Premium Architectural Paints &amp; Coatings</title>
        <meta name="description" content={settings.heroSubtitle} />
      </Helmet>

      {/* Editorial Luxury Hero */}
      <section className="relative bg-stone-950 text-white min-h-[82vh] flex items-center overflow-hidden">
        <img
          src={settings.heroBgUrl}
          alt="YALOGS PAINTS architectural interior"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-50 scale-[1.01]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-stone-950/85 via-stone-950/55 to-stone-950/25" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 md:py-36 w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="max-w-4xl space-y-8"
          >
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-lime-400">
              {BRAND_ESTABLISHED}
            </p>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.03] uppercase text-balance">
              {titleLines.map((line, i) => (
                <span key={i} className="block">
                  {line}
                </span>
              ))}
            </h1>

            <p className="text-lg sm:text-2xl text-stone-200 font-light tracking-wide max-w-xl">
              {settings.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-3">
              <Link
                to="/products"
                className="inline-flex items-center gap-2.5 bg-lime-500 hover:bg-lime-600 text-stone-950 font-extrabold px-8 py-4 rounded-full shadow-lg shadow-lime-500/20 transition-all whitespace-nowrap"
              >
                Discover Our Paints
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/30 backdrop-blur-sm text-white font-semibold px-8 py-4 rounded-full transition-all whitespace-nowrap"
              >
                Explore Services
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Smooth Colour & Texture Transition Strip */}
      <section className="relative bg-gradient-to-b from-[#EFEAE0] via-[#F4F0E8] to-white py-16 -mt-8 rounded-t-[3rem] z-20 border-t border-white/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45 }}
            className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-stone-300/70"
          >
            <div className="flex items-center gap-4 py-6 md:py-2 md:pr-8">
              <div className="w-14 h-14 rounded-2xl bg-stone-900 text-lime-400 flex items-center justify-center shrink-0 shadow-md">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div>
                <h2 className="font-bold text-lg text-stone-900">
                  25+ Years Experience
                </h2>
                <p className="text-sm text-stone-600">
                  Trusted coatings craftsmanship since 1998
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 py-6 md:py-2 md:px-8">
              <div className="w-14 h-14 rounded-2xl bg-lime-600 text-white flex items-center justify-center shrink-0 shadow-md">
                <Leaf className="w-7 h-7" />
              </div>
              <div>
                <h2 className="font-bold text-lg text-stone-900">
                  Low-VOC Natural Resins
                </h2>
                <p className="text-sm text-stone-600">
                  Eco-conscious, safe indoor air formulas
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 py-6 md:py-2 md:pl-8">
              <div className="w-14 h-14 rounded-2xl bg-[#B84A32] text-white flex items-center justify-center shrink-0 shadow-md">
                <Heart className="w-7 h-7" />
              </div>
              <div>
                <h2 className="font-bold text-lg text-stone-900">
                  Complete Surface Care
                </h2>
                <p className="text-sm text-stone-600">
                  From substrate priming to final sheen
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* About The Founder Snippet */}
      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center"
          >
            <div className="relative max-w-lg mx-auto lg:mx-0 w-full">
              <div className="absolute inset-0 bg-[#E6DFD2] rounded-3xl rotate-3" />
              <img
                src={settings.ceoPhotoUrl}
                alt={`${FOUNDER_NAME} - Founder of YALOGS PAINTS`}
                referrerPolicy="no-referrer"
                className="relative z-10 w-full aspect-square object-cover object-top rounded-3xl shadow-xl"
              />
              <div className="relative sm:absolute z-20 mt-4 sm:mt-0 sm:-bottom-6 sm:-right-6 bg-white rounded-2xl p-5 shadow-xl border border-stone-100 max-w-xs">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-extrabold text-stone-900 text-lg tabular-nums">
                    5.0 Rating
                  </span>
                  <div className="flex items-center text-yellow-400">
                    {[...Array(5)].map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-stone-600">
                  Trusted by architects, builders, and homeowners nationwide.
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <span className="text-xs font-bold uppercase tracking-widest text-lime-700">
                About The Founder
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight leading-tight text-balance">
                Meet {FOUNDER_NAME}: Visionary Leader in Architectural Coatings
              </h2>
              <p className="text-stone-600 leading-relaxed">
                For more than two decades, {FOUNDER_NAME} and the Yalogs
                Coatings Lab have dedicated their craft to creating architectural
                paints engineered specifically for West African daylight,
                tropical downpours, and refined interior living.
              </p>
              <p className="text-stone-600 leading-relaxed">
                Author of{' '}
                <em className="font-semibold text-stone-800">
                  The Yalogs Architectural Surface &amp; Colour Manual
                </em>{' '}
                and{' '}
                <em className="font-semibold text-stone-800">
                  Tropical Facade Durability &amp; Moisture Control
                </em>
                , she leads our Abeokuta manufacturing facility and colour
                studio with uncompromising pigment discipline.
              </p>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-lime-700 hover:text-lime-800 font-bold text-sm pt-2"
              >
                Read Full Biography
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Smooth Transition into Rich Sage-Stone Collection Showcase */}
      <section className="relative bg-gradient-to-b from-[#2E3829] via-[#262E22] to-[#1C1917] text-white py-24 overflow-hidden">
        <div
          className="absolute top-0 left-0 right-0 h-16 pointer-events-none opacity-95"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1440 64"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            <path
              d="M0,0 L1440,0 L1440,18 Q1080,62 720,28 T0,42 Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="space-y-3 max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-lime-400">
                Signature Collections
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Crafted Finishes for Every Surface
              </h2>
              <p className="text-stone-300 text-sm sm:text-base">
                From decorative and architectural paints to industrial coatings,
                wood finishes, specialised textures, thinners, and building materials.
              </p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-lime-500 hover:bg-lime-400 text-stone-950 font-extrabold text-sm px-6 py-3.5 rounded-full transition-colors self-start whitespace-nowrap"
            >
              Discover Our Paints
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredCollections.map((item) => {
              const IconComp = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-stone-900/65 border border-white/10 rounded-3xl overflow-hidden hover:border-lime-400/40 transition-all flex flex-col"
                >
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/25 to-transparent" />
                    <div className="absolute bottom-4 left-4 w-12 h-12 rounded-2xl bg-lime-500 text-stone-950 flex items-center justify-center shadow-lg">
                      <IconComp className="w-6 h-6" />
                    </div>
                  </div>
                  <div className="p-7 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <h3 className="text-xl font-bold text-white">
                        {item.title}
                      </h3>
                      <p className="text-sm text-stone-300 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                    <Link
                      to={`/products?category=${encodeURIComponent(item.title)}#paint-catalog`}
                      className="inline-flex items-center gap-1.5 text-lime-400 hover:text-lime-300 font-bold text-sm pt-2"
                    >
                      Explore Collection
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Before & After Room Transformation Section */}
      <section className="bg-[#F6F3EC] py-24 border-b border-stone-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <BeforeAfterRoom />
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white rounded-3xl p-6 sm:p-8 border border-stone-200">
            <div className="space-y-1">
              <h3 className="text-lg font-extrabold text-stone-900">
                Want to test custom colours on walls, ceilings, doors &amp; exteriors?
              </h3>
              <p className="text-sm text-stone-600">
                Open our Interactive Colour Studio, Harmony Finder, and Paint
                Quantity Calculator.
              </p>
            </div>
            <Link
              to="/products#colour-studio"
              className="inline-flex items-center gap-2 bg-stone-900 hover:bg-lime-600 text-white font-bold text-sm px-6 py-3.5 rounded-full transition-colors whitespace-nowrap"
            >
              Launch Colour Studio
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials Preview */}
      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-lime-700">
                Client &amp; Architect Reviews
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
                Voices of Craft &amp; Durability
              </h2>
            </div>
            <Link
              to="/testimonials"
              className="inline-flex items-center gap-2 text-lime-700 hover:text-lime-800 font-bold text-sm whitespace-nowrap"
            >
              View All Testimonials
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {DEFAULT_TESTIMONIALS.slice(0, 3).map((review) => (
              <div
                key={review.id}
                className="bg-stone-50 rounded-3xl p-8 border border-stone-100 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="w-10 h-10 rounded-xl bg-lime-100 text-lime-700 flex items-center justify-center">
                    <Quote className="w-5 h-5" />
                  </div>
                  <p className="text-stone-700 italic leading-relaxed text-sm">
                    &ldquo;{review.text}&rdquo;
                  </p>
                </div>
                <div className="pt-4 border-t border-stone-200/70">
                  <p className="font-bold text-stone-900 text-sm">
                    {review.author}
                  </p>
                  <p className="text-xs text-lime-700 font-medium">
                    {review.location}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Architectural Colour Consultation CTA */}
      <section className="relative bg-gradient-to-r from-[#4E6B24] via-lime-700 to-[#1B7A74] py-28 text-white overflow-hidden">
        <img
          src={DEFAULT_BANNER_IMAGE}
          alt="YALOGS PAINTS master craftsman applying architectural coating"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-overlay"
        />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <span className="inline-flex items-center gap-2 bg-white/15 border border-white/25 px-4 py-1.5 rounded-full text-xs font-bold tracking-wide">
            <Award className="w-3.5 h-3.5" />
            Bespoke Surface Craftsmanship
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-balance">
            Bring Lasting Colour to Your Space
          </h2>
          <p className="text-lime-50 text-lg max-w-2xl mx-auto leading-relaxed">
            Book an architectural colour consultation, request custom computerised
            tinting, or visit our showroom for wet sample boards curated by{' '}
            {settings.siteName}.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 bg-white hover:bg-stone-100 text-stone-900 font-bold px-8 py-4 rounded-full shadow-xl transition-colors"
            >
              Book a Consultation
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 bg-stone-900/35 hover:bg-stone-900/55 border border-white/30 text-white font-bold px-8 py-4 rounded-full transition-colors"
            >
              Visit Our Showroom
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
