import React, { useEffect, useRef, useState } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { CheckCircle2, Plus, Save, Trash2 } from 'lucide-react';
import { db, isFirebaseConfigured } from '../../firebase';
import { siteId } from '../../constants/siteConfig';
import {
  ensureDirectImgur,
  useSiteSettings,
  type SiteSettings,
} from '../../hooks/useSiteSettings';
import ImageUpload from '../../components/admin/ImageUpload';

const ICON_OPTIONS = [
  'ShieldCheck',
  'GraduationCap',
  'Award',
  'Leaf',
  'Heart',
  'BookOpen',
];

export default function AdminSettings() {
  const { settings } = useSiteSettings();
  const [form, setForm] = useState<SiteSettings>(settings);
  const isDirtyRef = useRef(false);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    if (!isDirtyRef.current) {
      setForm(settings);
    }
  }, [settings]);

  const updateField = <K extends keyof SiteSettings>(
    key: K,
    val: SiteSettings[K]
  ) => {
    isDirtyRef.current = true;
    setSavedBanner(false);
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const cleaned: SiteSettings = {
      ...form,
      logoUrl: ensureDirectImgur(form.logoUrl),
      heroBgUrl: ensureDirectImgur(form.heroBgUrl),
      aboutBgUrl: ensureDirectImgur(form.aboutBgUrl),
      servicesBgUrl: ensureDirectImgur(form.servicesBgUrl),
      blogBgUrl: ensureDirectImgur(form.blogBgUrl),
      ceoPhotoUrl: ensureDirectImgur(form.ceoPhotoUrl),
    };

    try {
      localStorage.setItem(
        `site_settings_cache_${siteId}`,
        JSON.stringify(cleaned)
      );
      if (isFirebaseConfigured && db) {
        await setDoc(doc(db, 'sites', siteId, 'settings', 'site'), cleaned, {
          merge: true,
        });
      }
      isDirtyRef.current = false;
      setSavedBanner(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-5xl space-y-8">
      {savedBanner && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-5 py-3.5 rounded-2xl text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-green-600" />
          Site settings saved and cached!
        </div>
      )}

      {/* Brand & Copy */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-stone-200 shadow-sm space-y-5">
        <h2 className="text-lg font-extrabold text-stone-900">
          Identity &amp; Hero Copy
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
              Website Name
            </label>
            <input
              type="text"
              value={form.siteName}
              onChange={(e) => updateField('siteName', e.target.value)}
              className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
              Footer Copyright Text
            </label>
            <input
              type="text"
              value={form.copyrightText}
              onChange={(e) => updateField('copyrightText', e.target.value)}
              className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
            Hero Section Title (supports &lt;br/&gt;)
          </label>
          <input
            type="text"
            value={form.heroTitle}
            onChange={(e) => updateField('heroTitle', e.target.value)}
            className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
            Hero Section Subtitle
          </label>
          <textarea
            value={form.heroSubtitle}
            onChange={(e) => updateField('heroSubtitle', e.target.value)}
            rows={3}
            className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm"
          />
        </div>
      </div>

      {/* Quick Facts */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-stone-200 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-stone-900">
            About Page - Quick Facts
          </h2>
          <button
            type="button"
            onClick={() =>
              updateField('aboutFacts', [
                ...form.aboutFacts,
                { icon: 'ShieldCheck', title: '', desc: '' },
              ])
            }
            className="inline-flex items-center gap-1.5 text-xs font-bold text-lime-700 hover:text-lime-800 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Quick Fact
          </button>
        </div>

        <div className="space-y-4">
          {form.aboutFacts.map((fact, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-stone-50 border border-stone-200 grid grid-cols-1 sm:grid-cols-12 gap-3 items-start"
            >
              <div className="sm:col-span-3">
                <select
                  value={fact.icon}
                  onChange={(e) => {
                    const next = [...form.aboutFacts];
                    next[idx] = { ...next[idx], icon: e.target.value };
                    updateField('aboutFacts', next);
                  }}
                  className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs"
                >
                  {ICON_OPTIONS.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-4">
                <input
                  type="text"
                  value={fact.title}
                  onChange={(e) => {
                    const next = [...form.aboutFacts];
                    next[idx] = { ...next[idx], title: e.target.value };
                    updateField('aboutFacts', next);
                  }}
                  placeholder="Fact Title"
                  className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-4">
                <input
                  type="text"
                  value={fact.desc}
                  onChange={(e) => {
                    const next = [...form.aboutFacts];
                    next[idx] = { ...next[idx], desc: e.target.value };
                    updateField('aboutFacts', next);
                  }}
                  placeholder="Short description"
                  className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-1 flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    updateField(
                      'aboutFacts',
                      form.aboutFacts.filter((_, i) => i !== idx)
                    )
                  }
                  className="text-red-500 hover:text-red-700 p-2 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Visual Assets */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-stone-200 shadow-sm space-y-6">
        <h2 className="text-lg font-extrabold text-stone-900">
          Brand Images &amp; Page Banners
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ImageUpload
            label="Logo (1:1)"
            value={form.logoUrl}
            onChange={(url) => updateField('logoUrl', url)}
            folder="settings"
            aspect={1}
          />
          <ImageUpload
            label="Founder / CEO Photo (1:1)"
            value={form.ceoPhotoUrl}
            onChange={(url) => updateField('ceoPhotoUrl', url)}
            folder="settings"
            aspect={1}
          />
          <ImageUpload
            label="Hero Background (16:9)"
            value={form.heroBgUrl}
            onChange={(url) => updateField('heroBgUrl', url)}
            folder="settings"
            aspect={16 / 9}
          />
          <ImageUpload
            label="About Page Banner (16:9)"
            value={form.aboutBgUrl}
            onChange={(url) => updateField('aboutBgUrl', url)}
            folder="settings"
            aspect={16 / 9}
          />
          <ImageUpload
            label="Services Page Banner (16:9)"
            value={form.servicesBgUrl}
            onChange={(url) => updateField('servicesBgUrl', url)}
            folder="settings"
            aspect={16 / 9}
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-lime-600 hover:bg-lime-700 text-white font-bold px-8 py-3.5 rounded-xl shadow-md cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving Settings...' : 'Save Site Settings'}
        </button>
      </div>
    </form>
  );
}
