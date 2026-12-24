import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase';
import {
  DEFAULT_BANNER_IMAGE,
  DEFAULT_CEO_IMAGE,
  DEFAULT_HERO_IMAGE,
  DEFAULT_LOGO_IMAGE,
  siteId,
} from '../constants/siteConfig';

export interface AboutFact {
  icon: string;
  title: string;
  desc: string;
}

export interface SiteSettings {
  siteName: string;
  logoUrl: string;
  heroBgUrl: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutBgUrl: string;
  aboutFacts: AboutFact[];
  servicesBgUrl: string;
  blogBgUrl: string;
  ceoPhotoUrl: string;
  copyrightText: string;
}

export const defaultSettings: SiteSettings = {
  siteName: 'YALOGS PAINTS',
  logoUrl: DEFAULT_LOGO_IMAGE,
  heroBgUrl: DEFAULT_HERO_IMAGE,
  heroTitle: 'COLOUR YOUR WORLD.<br/>DEFINE YOUR SPACE.',
  heroSubtitle: 'Premium paints. Exceptional finishes. Beautiful spaces.',
  aboutBgUrl: DEFAULT_BANNER_IMAGE,
  aboutFacts: [
    {
      icon: 'ShieldCheck',
      title: 'Established 1998',
      desc: 'Over 25 years of architectural coatings manufacturing and surface protection.',
    },
    {
      icon: 'Award',
      title: '100% Tropicalized Formula',
      desc: 'Tested against intense UV rays, monsoon humidity, and coastal salinity.',
    },
    {
      icon: 'Leaf',
      title: 'Low-VOC & Eco-Safe',
      desc: 'Water-based, low-odour formulations safe for homes, schools, and clinics.',
    },
    {
      icon: 'BookOpen',
      title: 'Bespoke Colour Lab',
      desc: 'Precision computerised tinting across 1,800+ architectural colour shades.',
    },
  ],
  servicesBgUrl: DEFAULT_BANNER_IMAGE,
  blogBgUrl: DEFAULT_HERO_IMAGE,
  ceoPhotoUrl: DEFAULT_CEO_IMAGE,
  copyrightText: '© 2026 YALOGS PAINTS Center. All rights reserved.',
};

export function ensureDirectImgur(url: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  const match = trimmed.match(/^https?:\/\/(?:www\.)?imgur\.com\/([a-zA-Z0-9]+)\/?$/);
  if (match && match[1]) {
    return `https://i.imgur.com/${match[1]}.jpg`;
  }
  return trimmed;
}

export function isDefaultOrEmpty(url: string | undefined | null): boolean {
  return !url || url.trim() === '';
}

const CACHE_KEY = `site_settings_cache_v4_${siteId}`;

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettings>(() => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as Partial<SiteSettings>;
        return {
          ...defaultSettings,
          ...parsed,
          logoUrl: isDefaultOrEmpty(parsed.logoUrl)
            ? defaultSettings.logoUrl
            : ensureDirectImgur(parsed.logoUrl!),
          heroBgUrl: isDefaultOrEmpty(parsed.heroBgUrl)
            ? defaultSettings.heroBgUrl
            : ensureDirectImgur(parsed.heroBgUrl!),
          aboutBgUrl: isDefaultOrEmpty(parsed.aboutBgUrl)
            ? defaultSettings.aboutBgUrl
            : ensureDirectImgur(parsed.aboutBgUrl!),
          servicesBgUrl: isDefaultOrEmpty(parsed.servicesBgUrl)
            ? defaultSettings.servicesBgUrl
            : ensureDirectImgur(parsed.servicesBgUrl!),
          blogBgUrl: isDefaultOrEmpty(parsed.blogBgUrl)
            ? defaultSettings.blogBgUrl
            : ensureDirectImgur(parsed.blogBgUrl!),
          ceoPhotoUrl: isDefaultOrEmpty(parsed.ceoPhotoUrl)
            ? defaultSettings.ceoPhotoUrl
            : ensureDirectImgur(parsed.ceoPhotoUrl!),
          aboutFacts:
            Array.isArray(parsed.aboutFacts) && parsed.aboutFacts.length > 0
              ? parsed.aboutFacts
              : defaultSettings.aboutFacts,
        };
      }
    } catch {
      // Ignore storage errors
    }
    return defaultSettings;
  });

  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setLoading(false);
      return;
    }

    const docRef = doc(db, 'sites', siteId, 'settings', 'site');
    const unsubscribe = onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<SiteSettings>;
          const merged: SiteSettings = {
            ...defaultSettings,
            ...data,
            siteName: data.siteName || defaultSettings.siteName,
            heroTitle: data.heroTitle || defaultSettings.heroTitle,
            heroSubtitle: data.heroSubtitle || defaultSettings.heroSubtitle,
            copyrightText: data.copyrightText || defaultSettings.copyrightText,
            logoUrl: isDefaultOrEmpty(data.logoUrl)
              ? defaultSettings.logoUrl
              : ensureDirectImgur(data.logoUrl!),
            heroBgUrl: isDefaultOrEmpty(data.heroBgUrl)
              ? defaultSettings.heroBgUrl
              : ensureDirectImgur(data.heroBgUrl!),
            aboutBgUrl: isDefaultOrEmpty(data.aboutBgUrl)
              ? defaultSettings.aboutBgUrl
              : ensureDirectImgur(data.aboutBgUrl!),
            servicesBgUrl: isDefaultOrEmpty(data.servicesBgUrl)
              ? defaultSettings.servicesBgUrl
              : ensureDirectImgur(data.servicesBgUrl!),
            blogBgUrl: isDefaultOrEmpty(data.blogBgUrl)
              ? defaultSettings.blogBgUrl
              : ensureDirectImgur(data.blogBgUrl!),
            ceoPhotoUrl: isDefaultOrEmpty(data.ceoPhotoUrl)
              ? defaultSettings.ceoPhotoUrl
              : ensureDirectImgur(data.ceoPhotoUrl!),
            aboutFacts:
              Array.isArray(data.aboutFacts) && data.aboutFacts.length > 0
                ? data.aboutFacts
                : defaultSettings.aboutFacts,
          };
          setSettings(merged);
          try {
            localStorage.setItem(CACHE_KEY, JSON.stringify(merged));
          } catch {
            // Ignore quota errors
          }
        }
        setLoading(false);
      },
      (error) => {
        console.warn('Site settings subscription error:', error.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  return { settings, loading };
}
