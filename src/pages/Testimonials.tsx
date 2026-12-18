import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { MessageCircle, Quote } from 'lucide-react';
import { db, isFirebaseConfigured } from '../firebase';
import { CONTACT_INFO, siteId } from '../constants/siteConfig';
import { useSiteSettings } from '../hooks/useSiteSettings';
import Pagination from '../components/Pagination';
import { DEFAULT_TESTIMONIALS, type TestimonialItem } from '../data/defaultData';

const ITEMS_PER_PAGE = 6;

export default function Testimonials() {
  const { settings } = useSiteSettings();
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(
    DEFAULT_TESTIMONIALS
  );
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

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
        } else {
          setTestimonials(DEFAULT_TESTIMONIALS);
        }
      },
      (err) => console.warn('Testimonials error:', err.message)
    );
    return () => unsub();
  }, []);

  const totalPages = Math.ceil(testimonials.length / ITEMS_PER_PAGE);
  const paginated = testimonials.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <div>
      <Helmet>
        <title>Testimonials | {settings.siteName}</title>
        <meta
          name="description"
          content="Read verified project stories and reviews from architects, contractors, and homeowners using Yalogs Paints."
        />
      </Helmet>

      {/* Header Banner */}
      <section className="bg-stone-900 text-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-lime-400">
            Client Feedback
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Client &amp; Architect Testimonials
          </h1>
          <p className="text-stone-300 max-w-2xl mx-auto text-lg">
            Real feedback from developments, residential builds, and surface
            transformations powered by {settings.siteName}.
          </p>
        </div>
      </section>

      {/* Grid */}
      <section className="py-16 bg-stone-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
            {paginated.map((t) => {
              const isLong = t.text.length > 280;
              const isExpanded = expandedId === t.id;
              const displayText =
                isLong && !isExpanded ? `${t.text.slice(0, 280)}...` : t.text;

              return (
                <div
                  key={t.id}
                  className="bg-white rounded-3xl p-8 border border-stone-100 shadow-sm flex flex-col justify-between h-full space-y-6"
                >
                  <div className="space-y-4">
                    <div className="w-11 h-11 rounded-2xl bg-lime-100 text-lime-600 flex items-center justify-center">
                      <Quote className="w-5 h-5" />
                    </div>
                    <p className="text-stone-700 leading-relaxed text-sm italic">
                      &ldquo;{displayText}&rdquo;
                    </p>
                    {isLong && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : t.id)
                        }
                        className="text-lime-600 hover:text-lime-700 font-bold text-sm cursor-pointer"
                      >
                        {isExpanded ? 'Read Less' : 'Read More'}
                      </button>
                    )}
                  </div>

                  <div className="pt-4 border-t border-stone-100 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-stone-900 text-white font-bold text-sm flex items-center justify-center shrink-0">
                      {t.author.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-stone-900 text-sm">
                        {t.author}
                      </p>
                      <p className="text-xs text-lime-700 font-medium">
                        {t.location}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-lime-600 py-20 text-white text-center">
        <div className="max-w-3xl mx-auto px-4 space-y-5">
          <h2 className="text-3xl font-extrabold">
            Have You Used Yalogs Paints on a Recent Project?
          </h2>
          <p className="text-lime-50">
            Share your finished space photos or ask our coatings team for
            technical support on WhatsApp.
          </p>
          <a
            href={CONTACT_INFO.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-white hover:bg-stone-100 text-lime-700 font-bold px-8 py-3.5 rounded-full shadow-lg transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
            Message Us on WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}
