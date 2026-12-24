import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { ArrowRight, BookOpen, Quote } from 'lucide-react';
import { db, isFirebaseConfigured } from '../firebase';
import {
  DEFAULT_CEO_SECONDARY_IMAGE,
  FOUNDER_NAME,
  siteId,
} from '../constants/siteConfig';
import { useSiteSettings } from '../hooks/useSiteSettings';
import IconResolver from '../components/IconResolver';
import { DEFAULT_TESTIMONIALS, type TestimonialItem } from '../data/defaultData';

export default function About() {
  const { settings } = useSiteSettings();
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(
    DEFAULT_TESTIMONIALS
  );

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;
    const q = query(
      collection(db, 'sites', siteId, 'testimonials'),
      orderBy('position', 'asc')
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (!snap.empty) {
          setTestimonials(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<TestimonialItem, 'id'>),
            }))
          );
        }
      },
      (err) => console.warn('About testimonials error:', err.message)
    );
    return () => unsub();
  }, []);

  return (
    <div>
      <Helmet>
        <title>About Us | {settings.siteName}</title>
        <meta
          name="description"
          content={`Learn about YALOGS PAINTS, our formulation heritage, founder ${FOUNDER_NAME}, and published technical coating guides.`}
        />
      </Helmet>

      {/* Header Banner */}
      <section className="relative bg-stone-900 text-white py-24 overflow-hidden">
        <img
          src={settings.aboutBgUrl}
          alt="YALOGS PAINTS studio"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-lime-400">
            Heritage &amp; Craft
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            About Us
          </h1>
          <p className="text-stone-300 max-w-2xl mx-auto text-lg">
            Over 25 years of architectural pigment precision, tropical weather
            protection, and dedicated surface artistry.
          </p>
        </div>
      </section>

      {/* Main 12-Column Grid */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left 5 columns */}
            <div className="lg:col-span-5 space-y-8">
              <div className="relative rounded-3xl overflow-hidden shadow-xl aspect-[3/4] bg-black">
                <img
                  src={DEFAULT_CEO_SECONDARY_IMAGE}
                  alt={FOUNDER_NAME}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top scale-[1.06] origin-left"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-900/20 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 text-white">
                  <h2 className="text-2xl font-extrabold">{FOUNDER_NAME}</h2>
                  <p className="text-lime-400 text-sm font-semibold">
                    Founder &amp; Chief Executive Director
                  </p>
                </div>
              </div>

              <div className="bg-stone-50 rounded-3xl p-7 border border-stone-100 space-y-5">
                <h3 className="text-lg font-bold text-stone-900">
                  Quick Facts
                </h3>
                <div className="space-y-4">
                  {settings.aboutFacts.map((fact, idx) => (
                    <div key={idx} className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-lime-100 text-lime-700 flex items-center justify-center shrink-0">
                        <IconResolver name={fact.icon} className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-stone-900">
                          {fact.title}
                        </h4>
                        <p className="text-xs text-stone-600 leading-relaxed">
                          {fact.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 7 columns */}
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-4">
                <span className="text-xs font-bold uppercase tracking-widest text-lime-600">
                  Our Story
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
                  Leadership &amp; Legacy in Coatings Engineering
                </h2>
                <p className="text-stone-600 leading-relaxed text-base">
                  Founded in 1998 in Abeokuta by {FOUNDER_NAME},{' '}
                  {settings.siteName} began with a clear objective: formulate
                  architectural emulsions and masonry shields capable of
                  withstanding harsh tropical heat, monsoon humidity, and
                  coastal air without fading or peeling.
                </p>
                <p className="text-stone-600 leading-relaxed text-base">
                  Under the visionary leadership of {FOUNDER_NAME}, our
                  laboratory combines pure acrylic binders, lightfast mineral
                  pigments, and low-VOC dispersion chemistry. Today, Yalogs
                  coatings protect private residences, hospitality estates,
                  hospitals, and institutional landmarks across Nigeria.
                </p>
              </div>

              <blockquote className="bg-lime-50 border-l-4 border-lime-500 rounded-r-3xl p-7 text-stone-800 italic text-lg leading-relaxed">
                &ldquo;A great paint does more than tint a wall—it shields the
                masonry underneath, honours natural light, and holds its dignity
                for a decade.&rdquo;
              </blockquote>

              <div className="space-y-4 pt-2">
                <h3 className="text-2xl font-bold text-stone-900">
                  Coatings Excellence &amp; Services
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Link
                    to="/products"
                    className="group bg-stone-50 hover:bg-lime-50 border border-stone-200 hover:border-lime-300 rounded-2xl p-6 transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <BookOpen className="w-6 h-6 text-lime-600" />
                      <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-lime-600 transition-colors" />
                    </div>
                    <h4 className="font-bold text-stone-900">
                      Architectural Paint Collections
                    </h4>
                    <p className="text-xs text-stone-600">
                      Emulsions, gloss enamels, primers &amp; Colour Studio
                    </p>
                  </Link>

                  <Link
                    to="/services"
                    className="group bg-stone-50 hover:bg-lime-50 border border-stone-200 hover:border-lime-300 rounded-2xl p-6 transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <BookOpen className="w-6 h-6 text-lime-600" />
                      <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-lime-600 transition-colors" />
                    </div>
                    <h4 className="font-bold text-stone-900">
                      Coatings &amp; Tinting Services
                    </h4>
                    <p className="text-xs text-stone-600">
                      On-site consultations, weather-shield &amp; decorative coats
                    </p>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Dark Section - Client Journeys */}
      <section className="bg-stone-900 text-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-lime-400">
              Verified Projects
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Project &amp; Client Journeys
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.slice(0, 6).map((t) => (
              <div
                key={t.id}
                className="bg-stone-800/70 border border-stone-700/80 rounded-3xl p-7 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <Quote className="w-7 h-7 text-lime-400" />
                  <p className="text-stone-200 text-sm leading-relaxed">
                    {t.text}
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-4 border-t border-stone-700">
                  <div className="w-10 h-10 rounded-full bg-lime-500 text-stone-950 font-extrabold flex items-center justify-center shrink-0">
                    {t.author.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-white">{t.author}</p>
                    <p className="text-xs text-lime-400">{t.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
