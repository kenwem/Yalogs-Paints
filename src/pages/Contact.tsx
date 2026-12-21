import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { db, isFirebaseConfigured } from '../firebase';
import { CONTACT_INFO, siteId } from '../constants/siteConfig';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { formatDateTimeDDMMYYYY } from '../utils/dateFormat';

export default function Contact() {
  const { settings } = useSiteSettings();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      if (isFirebaseConfigured && db) {
        await addDoc(collection(db, 'sites', siteId, 'messages'), {
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
          status: 'Unread',
          date: formatDateTimeDDMMYYYY(new Date()),
          createdAt: serverTimestamp(),
        });
      }
      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to send message right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Helmet>
        <title>Contact Us | {settings.siteName}</title>
        <meta
          name="description"
          content="Reach Yalogs Paints for architectural colour orders, showroom visits, bulk contractor quotes, and technical enquiries."
        />
      </Helmet>

      {/* Header Banner */}
      <section className="bg-stone-900 text-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-lime-400">
            Get In Touch
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Contact Us
          </h1>
          <p className="text-stone-300 max-w-2xl mx-auto text-lg">
            Visit our colour centers, call our technical desk, or send an
            enquiry for custom tinting and project supply.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-20 bg-stone-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Contact Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-3xl p-7 border border-stone-100 shadow-sm space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-lime-100 text-lime-700 flex items-center justify-center">
                <Phone className="w-5 h-5" />
              </div>
              <h2 className="font-bold text-stone-900">Phone</h2>
              <div className="text-sm text-stone-600 space-y-2 tabular-nums">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                    Head Office
                  </p>
                  {CONTACT_INFO.headOfficePhones.map((num) => (
                    <a
                      key={num}
                      href={`tel:${num.replace(/\s+/g, '')}`}
                      className="hover:text-lime-700 font-medium block"
                    >
                      {num}
                    </a>
                  ))}
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                    Ibadan Depot
                  </p>
                  {CONTACT_INFO.branchOfficePhones.map((num) => (
                    <a
                      key={num}
                      href={`tel:${num.replace(/\s+/g, '')}`}
                      className="hover:text-lime-700 font-medium block"
                    >
                      {num}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-7 border border-stone-100 shadow-sm space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-lime-100 text-lime-700 flex items-center justify-center">
                <MessageCircle className="w-5 h-5" />
              </div>
              <h2 className="font-bold text-stone-900">WhatsApp</h2>
              <a
                href={CONTACT_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-lime-600 hover:text-lime-700"
              >
                Chat now
              </a>
            </div>

            <div className="bg-white rounded-3xl p-7 border border-stone-100 shadow-sm space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-lime-100 text-lime-700 flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </div>
              <h2 className="font-bold text-stone-900">Email</h2>
              <a
                href={`mailto:${CONTACT_INFO.email}`}
                className="text-sm text-stone-600 hover:text-lime-700 break-all"
              >
                {CONTACT_INFO.email}
              </a>
            </div>

            <div className="bg-white rounded-3xl p-7 border border-stone-100 shadow-sm space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-lime-100 text-lime-700 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <h2 className="font-bold text-stone-900">Hours</h2>
              <div className="text-sm text-stone-600 space-y-1">
                <p>{CONTACT_INFO.hoursWeekday}</p>
                <p>{CONTACT_INFO.hoursSaturday}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Contact Form */}
            <div className="lg:col-span-7 bg-white rounded-3xl p-8 sm:p-10 shadow-sm border border-stone-100">
              <h2 className="text-2xl font-extrabold text-stone-900 mb-2">
                Send a Message
              </h2>
              <p className="text-sm text-stone-600 mb-6">
                Request product pricing, contractor supply terms, or colour
                consultation schedules.
              </p>

              {sent ? (
                <div className="py-12 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-green-100 text-green-700 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <h3 className="text-2xl font-bold text-stone-900">
                    Message Sent!
                  </h3>
                  <p className="text-sm text-stone-600 max-w-md mx-auto">
                    Thank you for reaching out to {settings.siteName}. Our team
                    will respond to your enquiry shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="bg-stone-900 hover:bg-stone-800 text-white font-bold px-6 py-3 rounded-full text-sm cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl">
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
                        Your Name
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        placeholder="Full name"
                        className="w-full rounded-xl border border-stone-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-lime-500"
                      />
                    </div>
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
                        className="w-full rounded-xl border border-stone-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-lime-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      required
                      placeholder="e.g. Bulk 20L Exterior Quote"
                      className="w-full rounded-xl border border-stone-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-lime-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
                      Message
                    </label>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={5}
                      required
                      placeholder="Tell us about your project, surface type, or quantity..."
                      className="w-full rounded-xl border border-stone-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-lime-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 bg-lime-600 hover:bg-lime-700 disabled:opacity-60 text-white font-bold px-8 py-3.5 rounded-full transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    {submitting ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              )}
            </div>

            {/* Locations Column */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-100 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-lime-100 text-lime-700 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-lime-600">
                      Main Plant &amp; Showroom
                    </span>
                    <h3 className="text-xl font-bold text-stone-900">
                      {CONTACT_INFO.headOfficeTitle}
                    </h3>
                  </div>
                </div>
                <address className="not-italic text-sm text-stone-600 leading-relaxed space-y-0.5">
                  {CONTACT_INFO.headOfficeLines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </address>
                <div className="pt-3 border-t border-stone-100 space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    Telephone
                  </p>
                  <div className="flex flex-col gap-1 text-sm font-semibold text-stone-800 tabular-nums">
                    {CONTACT_INFO.headOfficePhones.map((num) => (
                      <a
                        key={num}
                        href={`tel:${num.replace(/\s+/g, '')}`}
                        className="inline-flex items-center gap-2 hover:text-lime-700 transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 text-lime-600" />
                        {num}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-stone-900 text-white rounded-3xl p-8 shadow-sm space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-lime-500 text-stone-950 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-lime-400">
                      Regional Depot &amp; Distribution
                    </span>
                    <h3 className="text-xl font-bold">
                      {CONTACT_INFO.branchOfficeTitle}
                    </h3>
                  </div>
                </div>
                <address className="not-italic text-sm text-stone-300 leading-relaxed space-y-0.5">
                  {CONTACT_INFO.branchOfficeLines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </address>
                <div className="pt-3 border-t border-stone-800 space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
                    Telephone
                  </p>
                  <div className="flex flex-col gap-1 text-sm font-semibold text-stone-100 tabular-nums">
                    {CONTACT_INFO.branchOfficePhones.map((num) => (
                      <a
                        key={num}
                        href={`tel:${num.replace(/\s+/g, '')}`}
                        className="inline-flex items-center gap-2 hover:text-lime-400 transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 text-lime-400" />
                        {num}
                      </a>
                    ))}
                  </div>
                </div>
                <a
                  href={CONTACT_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-lime-400 hover:text-lime-300 pt-1"
                >
                  <MessageCircle className="w-4 h-4" />
                  Message on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
