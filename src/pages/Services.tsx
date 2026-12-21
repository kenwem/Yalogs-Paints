import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import {
  Calendar,
  CheckCircle2,
  MapPin,
  MessageCircle,
  X,
} from 'lucide-react';
import { db, isFirebaseConfigured } from '../firebase';
import { CONTACT_INFO, siteId } from '../constants/siteConfig';
import { useSiteSettings } from '../hooks/useSiteSettings';
import IconResolver from '../components/IconResolver';
import { DEFAULT_SERVICES, type ServiceItem } from '../data/defaultData';
import { htmlDateToDDMMYYYY } from '../utils/dateFormat';

const TIME_SLOTS = [
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
];

export default function Services() {
  const { settings } = useSiteSettings();
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [bookingService, setBookingService] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState(TIME_SLOTS[0]);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;
    const q = query(
      collection(db, 'sites', siteId, 'services'),
      orderBy('position', 'asc')
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (!snap.empty) {
          setServices(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<ServiceItem, 'id'>),
            }))
          );
        } else {
          setServices(DEFAULT_SERVICES);
        }
      },
      (err) => console.warn('Services listener error:', err.message)
    );
    return () => unsub();
  }, []);

  const openModal = (serviceTitle: string) => {
    setBookingService(serviceTitle);
    setBooked(false);
    setSubmitError('');
  };

  const closeModal = () => {
    setBookingService(null);
    setBooked(false);
    setSubmitError('');
  };

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingService) return;
    setSubmitting(true);
    setSubmitError('');

    const formattedDate = htmlDateToDDMMYYYY(date);

    try {
      if (isFirebaseConfigured && db) {
        await addDoc(collection(db, 'sites', siteId, 'appointments'), {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          service: bookingService,
          date: formattedDate,
          time,
          message: message.trim(),
          status: 'Pending',
          createdAt: serverTimestamp(),
        });
      }
      setBooked(true);
      setName('');
      setEmail('');
      setPhone('');
      setDate('');
      setTime(TIME_SLOTS[0]);
      setMessage('');
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to submit booking right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Helmet>
        <title>Our Services | {settings.siteName}</title>
        <meta
          name="description"
          content="Book architectural colour consultation, exterior weather-shield coating, decorative Venetian finishes, or industrial floor coating with Yalogs Paints."
        />
      </Helmet>

      {/* Header Banner */}
      <section className="relative bg-stone-900 text-white py-24 overflow-hidden">
        <img
          src={settings.servicesBgUrl}
          alt="Yalogs Paints services"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-lime-400">
            Coatings &amp; Application
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Our Services
          </h1>
          <p className="text-stone-300 max-w-2xl mx-auto text-lg">
            Specification, tinting, surface preparation, and master execution
            for homes, estates, and commercial facilities.
          </p>
        </div>
      </section>

      {/* Alternating Services List */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          {services.map((service, index) => (
            <div
              key={service.id}
              className={`flex flex-col lg:flex-row ${
                index % 2 !== 0 ? 'lg:flex-row-reverse' : ''
              } gap-10 lg:gap-14 items-center`}
            >
              <div className="w-full lg:w-1/2">
                <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-xl border border-stone-100">
                  <img
                    src={service.image || settings.servicesBgUrl}
                    alt={service.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="w-full lg:w-1/2 space-y-5">
                <div className="w-14 h-14 rounded-2xl bg-lime-100 text-lime-700 flex items-center justify-center">
                  <IconResolver name={service.icon} className="w-7 h-7" />
                </div>
                <h2 className="text-3xl font-extrabold text-stone-900 tracking-tight">
                  {service.title}
                </h2>
                <p className="text-stone-600 leading-relaxed">
                  {service.description}
                </p>

                {service.features && service.features.length > 0 && (
                  <ul className="space-y-2.5 pt-2">
                    {service.features.map((feat, fIdx) => (
                      <li
                        key={fIdx}
                        className="flex items-start gap-2.5 text-sm text-stone-700"
                      >
                        <CheckCircle2 className="w-4 h-4 text-lime-600 mt-0.5 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="pt-3">
                  <button
                    type="button"
                    onClick={() => openModal(service.title)}
                    className="inline-flex items-center gap-2 bg-lime-600 hover:bg-lime-700 text-white font-bold px-7 py-3.5 rounded-full shadow-md transition-colors cursor-pointer"
                  >
                    <Calendar className="w-4 h-4" />
                    Book This Service
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-lime-50 py-20 border-t border-lime-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-3xl font-extrabold text-stone-900">
            Need a Custom Site Inspection or Bill of Quantities?
          </h2>
          <p className="text-stone-600 max-w-2xl mx-auto">
            Speak directly with our coatings engineers on WhatsApp or visit our
            Abeokuta Head Office or Ibadan Depot for wet sample boards and bulk
            quotes.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href={CONTACT_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-lime-600 hover:bg-lime-700 text-white font-bold px-7 py-3.5 rounded-full shadow-md transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              WhatsApp Consultation
            </a>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 bg-white hover:bg-stone-100 text-stone-800 border border-stone-200 font-bold px-7 py-3.5 rounded-full transition-colors"
            >
              <MapPin className="w-5 h-5 text-lime-600" />
              View Showroom Locations
            </Link>
          </div>
        </div>
      </section>

      {/* Appointment Booking Modal */}
      {bookingService !== null && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-7 sm:p-8 shadow-2xl border border-stone-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-lime-600">
                  Schedule Consultation
                </span>
                <h3 className="text-2xl font-extrabold text-stone-900">
                  {bookingService}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {booked ? (
              <div className="text-center py-8 space-y-4">
                <div className="w-16 h-16 rounded-full bg-green-100 text-green-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h4 className="text-2xl font-bold text-stone-900">
                  Booking Received!
                </h4>
                <p className="text-sm text-stone-600 max-w-sm mx-auto">
                  Thank you. Our technical consultant will confirm your{' '}
                  <strong>{bookingService}</strong> schedule shortly.
                </p>
                <button
                  type="button"
                  onClick={closeModal}
                  className="bg-stone-900 hover:bg-stone-800 text-white font-bold px-6 py-3 rounded-full text-sm cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookSubmit} className="space-y-4">
                {submitError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl">
                    {submitError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="e.g. Tunde Adeyemi"
                    className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-lime-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-lime-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      placeholder="+234..."
                      className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-lime-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
                      Preferred Date
                    </label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                      className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-lime-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
                      Preferred Time
                    </label>
                    <select
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      required
                      className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-lime-500"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
                    Message (Optional)
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={3}
                    placeholder="Project location, estimated square metres, or preferred colours..."
                    className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-lime-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-lime-600 hover:bg-lime-700 disabled:opacity-60 text-white font-bold py-3.5 rounded-full transition-colors cursor-pointer"
                >
                  {submitting ? 'Submitting...' : 'Confirm Booking Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
