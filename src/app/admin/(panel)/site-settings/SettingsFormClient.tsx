'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { SiteSetting } from '@prisma/client';
import {
  Save,
  Loader2,
  Check,
  AlertCircle,
  ExternalLink,
  Search,
  Sparkles,
  Image as ImageIcon,
  HelpCircle,
  Truck,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { BRAND } from '@/lib/constants/site';
import { FAQ_ITEMS, type FAQItem } from '@/components/landing/ProductQualityFAQ';
import {
  defaultTrendingBanner,
  type TrendingBannerConfig,
} from '@/components/landing/TrendingGrid';
import type { GalleryPreviewItem } from '@/components/landing/GalleryStrip';

type SettingsTab = 'marquees' | 'banners' | 'faqs' | 'shipping';

interface DeliveryChargesConfig {
  insideDhaka: number;
  outsideDhaka: number;
}

interface SocialLinksConfig {
  facebook: string;
  instagram: string;
  tiktok: string;
  youtube: string;
  whatsapp: string;
  messenger: string;
}

const DEFAULT_ANNOUNCEMENTS: string[] = [
  `WELCOME TO ${BRAND.fullName.toUpperCase()} (${BRAND.shortName.toUpperCase()})`,
  'FREE DELIVERY ON ORDERS OVER ৳3,000',
  'PRO-GRADE PERFORMANCE SPORTSWEAR • EXPRESS COD NATIONWIDE',
];

const QUICK_ANNOUNCEMENT_PRESETS: string[] = [
  'FREE DELIVERY ON ORDERS OVER ৳3,000 ACROSS BANGLADESH',
  'NEW ARRIVAL: PRO-FLEX ATHLETIC TRACKSUITS LIVE NOW',
  'OPEN-BOX CASH ON DELIVERY VERIFICATION AVAILABLE',
  'USE CODE GS24 FOR SEASONAL ATHLETIC BUNDLES',
  '7-DAY HASSLE-FREE SIZE EXCHANGE GUARANTEE',
];

const TRENDING_TICKER_PRESETS: string[] = [
  `BEST OF ${BRAND.shortName.toUpperCase()} • PERFORMANCE SPORTSWEAR`,
  'LIMITED DROP // HIGH-VELOCITY TRAINING ESSENTIALS',
  `${BRAND.fullName.toUpperCase()} • ENGINEERED TO MOVE`,
];

const MANIFESTO_PRESETS: Array<{ label: string; line1: string; line2: string }> = [
  {
    label: 'Championship Core',
    line1: 'Engineered for Champions.',
    line2: 'Performance Gear, Built Exceptional.',
  },
  {
    label: 'Velocity Atelier',
    line1: 'Precision Athletic Cut.',
    line2: 'Relentless Motion in Every Fiber.',
  },
  {
    label: 'Pro Training Studio',
    line1: 'Zero Distraction Wear.',
    line2: 'Crafted for Daily Discipline.',
  },
];

const DEFAULT_GALLERY_ITEMS: GalleryPreviewItem[] = [
  {
    id: 'gallery-1',
    title: 'Apex Half-Zip Hoodie',
    image: '/images/products/apex-hoodie-crimson.webp',
    alt: `${BRAND.shortName} Apex Half-Zip Hoodie`,
  },
  {
    id: 'gallery-2',
    title: 'Velocity Cobalt Hoodie',
    image: '/images/products/apex-hoodie-cobalt.webp',
    alt: `${BRAND.shortName} Velocity Cobalt Hoodie`,
  },
  {
    id: 'gallery-3',
    title: 'Vanguard Olive Hoodie',
    image: '/images/products/apex-hoodie-olive.webp',
    alt: `${BRAND.shortName} Vanguard Olive Hoodie`,
  },
  {
    id: 'gallery-4',
    title: 'Stealth Obsidian Hoodie',
    image: '/images/products/apex-hoodie-obsidian.webp',
    alt: `${BRAND.shortName} Stealth Obsidian Hoodie`,
  },
  {
    id: 'gallery-5',
    title: 'Crimson Raglan Hoodie',
    image: '/images/products/crimson-raglan-hoodie.webp',
    alt: `${BRAND.shortName} Crimson Raglan Hoodie`,
  },
];

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function parseAnnouncementsList(
  announcementsJson: string | null | undefined,
  fallbackText: string | null | undefined
): string[] {
  const parsed = safeJsonParse<unknown>(announcementsJson, null);
  if (Array.isArray(parsed)) {
    const cleaned = parsed
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean);
    if (cleaned.length > 0) return cleaned;
  }
  if (fallbackText && fallbackText.trim()) {
    return [fallbackText.trim()];
  }
  return DEFAULT_ANNOUNCEMENTS;
}

function parseGalleryStrip(raw: string | null | undefined): GalleryPreviewItem[] {
  const parsed = safeJsonParse<unknown>(raw, null);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    return DEFAULT_GALLERY_ITEMS;
  }
  const items: GalleryPreviewItem[] = [];
  parsed.forEach((entry, idx) => {
    if (typeof entry === 'string' && entry.trim()) {
      items.push({
        id: `gallery-${idx + 1}`,
        title: `Look ${String(idx + 1).padStart(2, '0')}`,
        image: entry.trim(),
        alt: `${BRAND.shortName} Studio Look ${idx + 1}`,
      });
    } else if (entry && typeof entry === 'object') {
      const rec = entry as Record<string, unknown>;
      const image = typeof rec.image === 'string' ? rec.image.trim() : '';
      if (image) {
        items.push({
          id: typeof rec.id === 'string' && rec.id ? rec.id : `gallery-${idx + 1}`,
          title:
            typeof rec.title === 'string' && rec.title
              ? rec.title
              : `Look ${String(idx + 1).padStart(2, '0')}`,
          image,
          alt:
            typeof rec.alt === 'string' && rec.alt
              ? rec.alt
              : `${BRAND.shortName} Studio Look ${idx + 1}`,
        });
      }
    }
  });
  return items.length > 0 ? items : DEFAULT_GALLERY_ITEMS;
}

function moveArrayItem<T>(list: T[], index: number, direction: 'up' | 'down'): T[] {
  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= list.length) return list;
  const copy = [...list];
  const [moved] = copy.splice(index, 1);
  copy.splice(targetIndex, 0, moved);
  return copy;
}

export function SettingsFormClient({ initialSettings }: { initialSettings: SiteSetting }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<SettingsTab>('marquees');

  // Top Announcement Bar
  const [announcements, setAnnouncements] = useState<string[]>(() =>
    parseAnnouncementsList(initialSettings.announcementsJson, initialSettings.announcementText)
  );
  const [newAnnouncement, setNewAnnouncement] = useState('');

  // Trending HUD Ticker & Style Manifesto
  const [trendingMarqueeText, setTrendingMarqueeText] = useState(
    initialSettings.trendingMarqueeText ||
      `BEST OF ${BRAND.shortName.toUpperCase()} • PERFORMANCE SPORTSWEAR`
  );
  const [manifestoLine1, setManifestoLine1] = useState(
    initialSettings.manifestoLine1 || 'Engineered for Champions.'
  );
  const [manifestoLine2, setManifestoLine2] = useState(
    initialSettings.manifestoLine2 || 'Performance Gear, Built Exceptional.'
  );

  // Hero & Showcase Banners
  const [heroTagline, setHeroTagline] = useState(
    initialSettings.heroTagline || BRAND.tagline
  );
  const [heroBackgroundWord, setHeroBackgroundWord] = useState(
    initialSettings.heroBackgroundWord || BRAND.shortName.toUpperCase()
  );
  const [heroModelImage, setHeroModelImage] = useState(
    initialSettings.heroModelImage || '/images/hero-model.png'
  );
  const [trendingBanner, setTrendingBanner] = useState<TrendingBannerConfig>(() => {
    const parsed = safeJsonParse<Partial<TrendingBannerConfig>>(
      initialSettings.trendingBannerJson,
      {}
    );
    return {
      mediaType: parsed.mediaType === 'video' ? 'video' : 'image',
      imageUrl: parsed.imageUrl || defaultTrendingBanner.imageUrl,
      videoUrl: parsed.videoUrl || '',
      linkUrl: parsed.linkUrl || '/trending',
      buttonText: parsed.buttonText || 'Explore Collection',
    };
  });

  // Studio Gallery Strip
  const [galleryItems, setGalleryItems] = useState<GalleryPreviewItem[]>(() =>
    parseGalleryStrip(initialSettings.galleryStripJson)
  );

  // Quality & Trust FAQs
  const [faqs, setFaqs] = useState<FAQItem[]>(() => {
    const parsed = safeJsonParse<FAQItem[]>(initialSettings.faqJson, []);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : FAQ_ITEMS;
  });
  const [previewOpenFaqId, setPreviewOpenFaqId] = useState<string | null>(null);

  // Shipping, Contact & Social
  const initialDelivery = safeJsonParse<Partial<DeliveryChargesConfig>>(
    initialSettings.deliveryCharges,
    {}
  );
  const [insideDhaka, setInsideDhaka] = useState<number>(
    Number.isFinite(initialDelivery.insideDhaka) ? Number(initialDelivery.insideDhaka) : 70
  );
  const [outsideDhaka, setOutsideDhaka] = useState<number>(
    Number.isFinite(initialDelivery.outsideDhaka) ? Number(initialDelivery.outsideDhaka) : 130
  );
  const [freeDeliveryMin, setFreeDeliveryMin] = useState<number>(
    initialSettings.freeDeliveryMin ?? 3000
  );

  const [contactPhone, setContactPhone] = useState(
    initialSettings.contactPhone || BRAND.defaultPhone
  );
  const [contactEmail, setContactEmail] = useState(
    initialSettings.contactEmail || BRAND.defaultEmail
  );
  const [whatsapp, setWhatsapp] = useState(
    initialSettings.whatsapp || BRAND.defaultWhatsapp
  );
  const [address, setAddress] = useState(
    initialSettings.address || BRAND.defaultAddress
  );

  const initialSocial = safeJsonParse<Partial<SocialLinksConfig>>(
    initialSettings.socialLinks,
    {}
  );
  const [socialLinks, setSocialLinks] = useState<SocialLinksConfig>({
    facebook: initialSocial.facebook || '',
    instagram: initialSocial.instagram || '',
    tiktok: initialSocial.tiktok || '',
    youtube: initialSocial.youtube || '',
    whatsapp: initialSocial.whatsapp || '',
    messenger: initialSocial.messenger || '',
  });

  // UI Status State
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [pinging, setPinging] = useState(false);
  const [pingResult, setPingResult] = useState<string | null>(null);

  async function uploadMediaFile(
    file: File,
    folder: string,
    key: string,
    onSuccess: (url: string) => void
  ) {
    setUploadingKey(key);
    setErrorMsg(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const json = (await res.json()) as { success?: boolean; url?: string; error?: string };

      if (!res.ok || !json.success || !json.url) {
        throw new Error(json.error || 'Upload failed');
      }
      onSuccess(json.url);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'File upload failed';
      setErrorMsg(message);
    } finally {
      setUploadingKey(null);
    }
  }

  async function handleSaveAll() {
    setSaving(true);
    setSavedBanner(false);
    setErrorMsg(null);
    try {
      const sanitizedAnnouncements = announcements
        .map((line) => line.trim())
        .filter(Boolean);

      const sanitizedGallery = galleryItems
        .filter((item) => item.image.trim())
        .map((item, idx) => ({
          id: item.id || `gallery-${idx + 1}`,
          title: item.title.trim() || `Look ${String(idx + 1).padStart(2, '0')}`,
          image: item.image.trim(),
          alt: (item.alt || '').trim() || `${BRAND.shortName} Studio Look ${idx + 1}`,
        }));

      const normalizedFaqs = faqs.map((item, idx) => ({
        ...item,
        number: String(idx + 1).padStart(2, '0'),
        highlights: item.highlights.map((h) => h.trim()).filter(Boolean),
      }));

      const payload = {
        announcementText: sanitizedAnnouncements[0] || null,
        announcementsJson: JSON.stringify(sanitizedAnnouncements),
        trendingMarqueeText: trendingMarqueeText.trim(),
        manifestoLine1: manifestoLine1.trim(),
        manifestoLine2: manifestoLine2.trim(),
        heroTagline: heroTagline.trim(),
        heroBackgroundWord: heroBackgroundWord.trim(),
        heroModelImage: heroModelImage.trim(),
        trendingBannerJson: JSON.stringify(trendingBanner),
        galleryStripJson: JSON.stringify(sanitizedGallery),
        faqJson: JSON.stringify(normalizedFaqs),
        freeDeliveryMin: Number(freeDeliveryMin) || 0,
        deliveryCharges: JSON.stringify({
          insideDhaka: Number(insideDhaka) || 0,
          outsideDhaka: Number(outsideDhaka) || 0,
        }),
        contactPhone: contactPhone.trim(),
        contactEmail: contactEmail.trim(),
        whatsapp: whatsapp.trim(),
        address: address.trim(),
        socialLinks: JSON.stringify(socialLinks),
      };

      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to save site settings');
      }

      setSavedBanner(true);
      router.refresh();
      setTimeout(() => setSavedBanner(false), 3500);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Save failed';
      setErrorMsg(message);
    } finally {
      setSaving(false);
    }
  }

  async function handlePingSearchEngines() {
    setPinging(true);
    setPingResult(null);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/admin/indexing/ping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const json = (await res.json()) as {
        success?: boolean;
        message?: string;
        error?: string;
        indexNowSuccess?: boolean;
        googleNotifiedCount?: number;
      };

      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to notify search engines');
      }
      setPingResult(
        `${json.message || 'Ping complete'} (IndexNow: ${
          json.indexNowSuccess ? 'OK' : 'Skipped/Unconfigured'
        }, Google: ${json.googleNotifiedCount ?? 0})`
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Indexing ping failed';
      setErrorMsg(message);
    } finally {
      setPinging(false);
    }
  }

  function addAnnouncement(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setAnnouncements((prev) => [...prev, trimmed]);
  }

  function updateFaqField(index: number, patch: Partial<FAQItem>) {
    setFaqs((prev) => prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item)));
  }

  function addNewFaq() {
    const nextNumber = String(faqs.length + 1).padStart(2, '0');
    setFaqs((prev) => [
      ...prev,
      {
        id: `faq-${Date.now()}`,
        number: nextNumber,
        badge: 'Athlete Support',
        question: 'New FAQ Question',
        answer: 'Write clear details regarding sizing, performance fabric, or delivery policy.',
        highlights: ['Verified Quality', 'Nationwide COD'],
      },
    ]);
  }

  function addGallerySlide() {
    setGalleryItems((prev) => [
      ...prev,
      {
        id: `gallery-${Date.now()}`,
        title: `Studio Look ${String(prev.length + 1).padStart(2, '0')}`,
        image: '/images/products/apex-hoodie-crimson.webp',
        alt: `${BRAND.shortName} Athletic Hoodie Look`,
      },
    ]);
  }

  const tabs: Array<{ id: SettingsTab; label: string; icon: React.ReactNode }> = [
    { id: 'marquees', label: 'Marquees & Announcements', icon: <Sparkles className="h-4 w-4" /> },
    { id: 'banners', label: 'Hero, Banners & Gallery', icon: <ImageIcon className="h-4 w-4" /> },
    { id: 'faqs', label: 'Quality & Trust FAQs', icon: <HelpCircle className="h-4 w-4" /> },
    { id: 'shipping', label: 'Delivery, Contact & Social', icon: <Truck className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-col justify-between gap-4 border border-neutral-200 bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-neutral-500">
            {BRAND.fullName} CMS
          </p>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-neutral-900">
            Site Settings & Storefront Control
          </h1>
          <p className="mt-1 text-xs text-neutral-500">
            Manage announcements, hero showcase, editorial manifestos, FAQs, shipping charges, and contact channels.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 border border-neutral-300 bg-white px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-neutral-800 transition-colors hover:bg-neutral-50"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Store
          </a>

          <button
            type="button"
            onClick={handlePingSearchEngines}
            disabled={pinging}
            className="inline-flex items-center gap-1.5 border border-neutral-300 bg-white px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-neutral-800 transition-colors hover:bg-neutral-50 disabled:opacity-50"
          >
            {pinging ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
            Ping Search Engines
          </button>

          <button
            type="button"
            onClick={handleSaveAll}
            disabled={saving}
            className="inline-flex items-center gap-2 bg-neutral-900 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-neutral-800 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save All Settings
          </button>
        </div>
      </div>

      {/* Feedback Alerts */}
      {savedBanner && (
        <div className="flex items-center gap-2.5 border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <Check className="h-4 w-4 shrink-0" />
          Storefront settings saved and cache invalidated across live pages.
        </div>
      )}

      {pingResult && (
        <div className="flex items-center justify-between gap-2 border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-900">
          <span>{pingResult}</span>
          <button
            type="button"
            onClick={() => setPingResult(null)}
            className="font-mono text-[10px] uppercase tracking-wider underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2.5 border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-neutral-200">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold uppercase tracking-wider transition-colors ${
                isActive
                  ? 'border-neutral-900 bg-white text-neutral-900'
                  : 'border-transparent text-neutral-500 hover:bg-neutral-100/70 hover:text-neutral-800'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: MARQUEES & ANNOUNCEMENTS */}
      {activeTab === 'marquees' && (
        <div className="space-y-6">
          {/* Announcement Bar Section */}
          <div className="border border-neutral-200 bg-white p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-900">
              Top Announcement Ticker
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              Rotating top-bar messages displayed above the storefront header.
            </p>

            {/* Live Preview */}
            <div className="mt-4 overflow-hidden bg-neutral-950 px-4 py-2.5 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-amber-300">
              {announcements.length > 0
                ? announcements.join('   ◆   ')
                : `WELCOME TO ${BRAND.fullName.toUpperCase()}`}
            </div>

            {/* Active Items List */}
            <div className="mt-4 space-y-2">
              {announcements.map((item, idx) => (
                <div key={`${idx}-${item.slice(0, 12)}`} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={item}
                    onChange={(e) =>
                      setAnnouncements((prev) =>
                        prev.map((val, i) => (i === idx ? e.target.value : val))
                      )
                    }
                    className="flex-1 border border-neutral-300 px-3 py-2 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setAnnouncements((prev) => moveArrayItem(prev, idx, 'up'))}
                    disabled={idx === 0}
                    className="border border-neutral-200 p-2 text-neutral-600 hover:bg-neutral-100 disabled:opacity-30"
                    aria-label="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setAnnouncements((prev) => moveArrayItem(prev, idx, 'down'))}
                    disabled={idx === announcements.length - 1}
                    className="border border-neutral-200 p-2 text-neutral-600 hover:bg-neutral-100 disabled:opacity-30"
                    aria-label="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAnnouncements((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="border border-red-200 p-2 text-red-600 hover:bg-red-50"
                    aria-label="Remove announcement"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Custom Announcement */}
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={newAnnouncement}
                onChange={(e) => setNewAnnouncement(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addAnnouncement(newAnnouncement);
                    setNewAnnouncement('');
                  }
                }}
                placeholder="Type a new top bar announcement..."
                className="flex-1 border border-neutral-300 px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  addAnnouncement(newAnnouncement);
                  setNewAnnouncement('');
                }}
                className="inline-flex items-center gap-1.5 bg-neutral-900 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-neutral-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>

            {/* Quick Presets */}
            <div className="mt-4">
              <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                Quick Insert Athletic Templates
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_ANNOUNCEMENT_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => addAnnouncement(preset)}
                    className="border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[11px] text-neutral-700 transition-colors hover:border-neutral-900 hover:bg-white"
                  >
                    + {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Trending HUD Marquee */}
          <div className="border border-neutral-200 bg-white p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-900">
              Trending Drop HUD Marquee
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              Scrolling ticker displayed directly above the Trending Sportswear grid.
            </p>
            <input
              type="text"
              value={trendingMarqueeText}
              onChange={(e) => setTrendingMarqueeText(e.target.value)}
              className="mt-3 w-full border border-neutral-300 px-3 py-2 text-xs font-medium uppercase tracking-wider focus:border-neutral-900 focus:outline-none"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {TRENDING_TICKER_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTrendingMarqueeText(preset)}
                  className="border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[11px] text-neutral-700 hover:border-neutral-900"
                >
                  {preset}
                </button>
              ))}
            </div>
            <div className="mt-4 border border-neutral-800 bg-neutral-950 px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.25em] text-cyan-300">
              {trendingMarqueeText} &nbsp; /// &nbsp; {trendingMarqueeText}
            </div>
          </div>

          {/* Style Manifesto */}
          <div className="border border-neutral-200 bg-white p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-900">
              Editorial Style Manifesto Strip
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              Dual-line brand statement scrolling beneath the hero section.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Primary Manifesto Line
                </label>
                <input
                  type="text"
                  value={manifestoLine1}
                  onChange={(e) => setManifestoLine1(e.target.value)}
                  className="w-full border border-neutral-300 px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Secondary Accent Line
                </label>
                <input
                  type="text"
                  value={manifestoLine2}
                  onChange={(e) => setManifestoLine2(e.target.value)}
                  className="w-full border border-neutral-300 px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
                />
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {MANIFESTO_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setManifestoLine1(preset.line1);
                    setManifestoLine2(preset.line2);
                  }}
                  className="border border-neutral-200 bg-neutral-50 px-3 py-1 text-[11px] font-medium text-neutral-700 hover:border-neutral-900"
                >
                  Apply: {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HERO, BANNERS & GALLERY */}
      {activeTab === 'banners' && (
        <div className="space-y-6">
          {/* Hero Section */}
          <div className="border border-neutral-200 bg-white p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-900">
              Hero Identity & Athlete Visual
            </h2>
            <div className="mt-4 grid gap-6 lg:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Oversized Background Wordmark
                  </label>
                  <input
                    type="text"
                    value={heroBackgroundWord}
                    onChange={(e) => setHeroBackgroundWord(e.target.value)}
                    placeholder="GS APPAREL"
                    className="w-full border border-neutral-300 px-3 py-2 text-xs uppercase tracking-wider focus:border-neutral-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Hero Tagline
                  </label>
                  <input
                    type="text"
                    value={heroTagline}
                    onChange={(e) => setHeroTagline(e.target.value)}
                    placeholder={BRAND.tagline}
                    className="w-full border border-neutral-300 px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Hero Model Image URL
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={heroModelImage}
                      onChange={(e) => setHeroModelImage(e.target.value)}
                      className="flex-1 border border-neutral-300 px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1.5 border border-neutral-300 bg-neutral-50 px-3 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-100">
                      {uploadingKey === 'hero' ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            void uploadMediaFile(file, 'hero', 'hero', setHeroModelImage);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="relative flex min-h-[220px] items-center justify-center overflow-hidden border border-neutral-200 bg-[#f6f3ee] p-4">
                <span className="pointer-events-none select-none font-serif text-4xl font-bold uppercase tracking-widest text-neutral-900/10">
                  {heroBackgroundWord}
                </span>
                {heroModelImage && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={heroModelImage}
                    alt="Hero Model Preview"
                    className="relative z-10 max-h-48 object-contain"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Trending Promo Banner */}
          <div className="border border-neutral-200 bg-white p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-900">
              Collection Showcase Banner
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Media Mode
                </label>
                <select
                  value={trendingBanner.mediaType}
                  onChange={(e) =>
                    setTrendingBanner((prev) => ({
                      ...prev,
                      mediaType: e.target.value === 'video' ? 'video' : 'image',
                    }))
                  }
                  className="w-full border border-neutral-300 bg-white px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
                >
                  <option value="image">Image Banner</option>
                  <option value="video">Looping Video Banner (MP4 / WebM)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  CTA Destination URL
                </label>
                <input
                  type="text"
                  value={trendingBanner.linkUrl}
                  onChange={(e) =>
                    setTrendingBanner((prev) => ({ ...prev, linkUrl: e.target.value }))
                  }
                  className="w-full border border-neutral-300 px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Banner Image URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={trendingBanner.imageUrl}
                    onChange={(e) =>
                      setTrendingBanner((prev) => ({ ...prev, imageUrl: e.target.value }))
                    }
                    className="flex-1 border border-neutral-300 px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1 border border-neutral-300 bg-neutral-50 px-3 py-2 text-xs font-semibold hover:bg-neutral-100">
                    {uploadingKey === 'banner-img' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          void uploadMediaFile(file, 'banners', 'banner-img', (url) =>
                            setTrendingBanner((prev) => ({ ...prev, imageUrl: url }))
                          );
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  CTA Button Label
                </label>
                <input
                  type="text"
                  value={trendingBanner.buttonText}
                  onChange={(e) =>
                    setTrendingBanner((prev) => ({ ...prev, buttonText: e.target.value }))
                  }
                  className="w-full border border-neutral-300 px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
                />
              </div>
              {trendingBanner.mediaType === 'video' && (
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Video URL (MP4 / WebM)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={trendingBanner.videoUrl || ''}
                      onChange={(e) =>
                        setTrendingBanner((prev) => ({ ...prev, videoUrl: e.target.value }))
                      }
                      className="flex-1 border border-neutral-300 px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1 border border-neutral-300 bg-neutral-50 px-3 py-2 text-xs font-semibold hover:bg-neutral-100">
                      <Upload className="h-3.5 w-3.5" />
                      Upload Video
                      <input
                        type="file"
                        accept="video/mp4,video/webm"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            void uploadMediaFile(file, 'banners', 'banner-vid', (url) =>
                              setTrendingBanner((prev) => ({ ...prev, videoUrl: url }))
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Studio Gallery Strip */}
          <div className="border border-neutral-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-900">
                  Editorial Lookbook Gallery Strip
                </h2>
                <p className="mt-1 text-xs text-neutral-500">
                  Horizontal athletic showcase cards displayed between the manifesto and trending drop.
                </p>
              </div>
              <button
                type="button"
                onClick={addGallerySlide}
                className="inline-flex items-center gap-1.5 bg-neutral-900 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-neutral-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Look
              </button>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {galleryItems.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex gap-3 border border-neutral-200 bg-neutral-50/50 p-3"
                >
                  <div className="h-24 w-20 shrink-0 overflow-hidden border border-neutral-200 bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.alt || item.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) =>
                        setGalleryItems((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, title: e.target.value } : row
                          )
                        )
                      }
                      placeholder="Look Title"
                      className="w-full border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold focus:border-neutral-900 focus:outline-none"
                    />
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={item.image}
                        onChange={(e) =>
                          setGalleryItems((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, image: e.target.value } : row
                            )
                          )
                        }
                        placeholder="/images/products/..."
                        className="flex-1 border border-neutral-300 bg-white px-2.5 py-1.5 text-[11px] focus:border-neutral-900 focus:outline-none"
                      />
                      <label className="inline-flex cursor-pointer items-center border border-neutral-300 bg-white px-2 py-1 text-[11px] font-medium hover:bg-neutral-100">
                        <Upload className="h-3 w-3" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              void uploadMediaFile(file, 'gallery', `gal-${idx}`, (url) =>
                                setGalleryItems((prev) =>
                                  prev.map((row, i) =>
                                    i === idx ? { ...row, image: url } : row
                                  )
                                )
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setGalleryItems((prev) => moveArrayItem(prev, idx, 'up'))
                        }
                        disabled={idx === 0}
                        className="border border-neutral-200 bg-white p-1 text-neutral-600 hover:bg-neutral-100 disabled:opacity-30"
                        aria-label="Move slide up"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setGalleryItems((prev) => moveArrayItem(prev, idx, 'down'))
                        }
                        disabled={idx === galleryItems.length - 1}
                        className="border border-neutral-200 bg-white p-1 text-neutral-600 hover:bg-neutral-100 disabled:opacity-30"
                        aria-label="Move slide down"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setGalleryItems((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="border border-red-200 bg-white p-1 text-red-600 hover:bg-red-50"
                        aria-label="Remove slide"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FAQS */}
      {activeTab === 'faqs' && (
        <div className="space-y-6">
          <div className="border border-neutral-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-900">
                  Transparency & Quality Assurance FAQs
                </h2>
                <p className="mt-1 text-xs text-neutral-500">
                  Manage expandable customer Q&A cards shown on the storefront homepage.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setFaqs(FAQ_ITEMS)}
                  className="inline-flex items-center gap-1.5 border border-neutral-300 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Defaults
                </button>
                <button
                  type="button"
                  onClick={addNewFaq}
                  className="inline-flex items-center gap-1.5 bg-neutral-900 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-neutral-800"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add FAQ
                </button>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {faqs.map((faq, idx) => (
                <div
                  key={faq.id}
                  className="border border-neutral-200 bg-neutral-50/40 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-neutral-700">
                      #{String(idx + 1).padStart(2, '0')} — {faq.badge}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setFaqs((prev) => moveArrayItem(prev, idx, 'up'))}
                        disabled={idx === 0}
                        className="border border-neutral-200 bg-white p-1.5 text-neutral-600 hover:bg-neutral-100 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setFaqs((prev) => moveArrayItem(prev, idx, 'down'))}
                        disabled={idx === faqs.length - 1}
                        className="border border-neutral-200 bg-white p-1.5 text-neutral-600 hover:bg-neutral-100 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setFaqs((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold uppercase text-neutral-600">
                        Category Badge
                      </label>
                      <input
                        type="text"
                        value={faq.badge}
                        onChange={(e) => updateFaqField(idx, { badge: e.target.value })}
                        className="w-full border border-neutral-300 bg-white px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold uppercase text-neutral-600">
                        Highlights (comma separated)
                      </label>
                      <input
                        type="text"
                        value={faq.highlights.join(', ')}
                        onChange={(e) =>
                          updateFaqField(idx, {
                            highlights: e.target.value.split(',').map((s) => s.trim()),
                          })
                        }
                        className="w-full border border-neutral-300 bg-white px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase text-neutral-600">
                      Question
                    </label>
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => updateFaqField(idx, { question: e.target.value })}
                      className="w-full border border-neutral-300 bg-white px-3 py-2 text-xs font-semibold focus:border-neutral-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase text-neutral-600">
                      Answer
                    </label>
                    <textarea
                      rows={3}
                      value={faq.answer}
                      onChange={(e) => updateFaqField(idx, { answer: e.target.value })}
                      className="w-full border border-neutral-300 bg-white px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live FAQ Accordion Preview */}
          <div className="border border-neutral-200 bg-[#f6f3ee] p-6">
            <p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-neutral-500">
              Live Accordion Preview
            </p>
            <div className="divide-y divide-neutral-300 border border-neutral-300 bg-white">
              {faqs.map((item, idx) => {
                const open = previewOpenFaqId === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewOpenFaqId((prev) => (prev === item.id ? null : item.id))
                      }
                      className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-bold text-neutral-900"
                    >
                      <span>
                        {String(idx + 1).padStart(2, '0')} — {item.question}
                      </span>
                      <span className="font-mono text-sm">{open ? '−' : '+'}</span>
                    </button>
                    {open && (
                      <div className="border-t border-neutral-200 bg-neutral-50 px-4 py-3 text-xs text-neutral-700">
                        <p>{item.answer}</p>
                        {item.highlights.filter(Boolean).length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {item.highlights.filter(Boolean).map((h) => (
                              <span
                                key={h}
                                className="border border-neutral-300 bg-white px-2 py-0.5 font-mono text-[10px] uppercase text-neutral-700"
                              >
                                {h}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SHIPPING, CONTACT & SOCIAL */}
      {activeTab === 'shipping' && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Delivery Configuration */}
          <div className="border border-neutral-200 bg-white p-6 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-900">
              Courier Delivery & Free Shipping Rules
            </h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">
                Inside Dhaka Courier Charge (BDT)
              </label>
              <input
                type="number"
                min={0}
                value={insideDhaka}
                onChange={(e) => setInsideDhaka(Number(e.target.value))}
                className="w-full border border-neutral-300 px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">
                Outside Dhaka Courier Charge (BDT)
              </label>
              <input
                type="number"
                min={0}
                value={outsideDhaka}
                onChange={(e) => setOutsideDhaka(Number(e.target.value))}
                className="w-full border border-neutral-300 px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">
                Free Delivery Order Threshold (BDT)
              </label>
              <input
                type="number"
                min={0}
                value={freeDeliveryMin}
                onChange={(e) => setFreeDeliveryMin(Number(e.target.value))}
                className="w-full border border-neutral-300 px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
              />
            </div>
          </div>

          {/* Contact Information */}
          <div className="border border-neutral-200 bg-white p-6 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-900">
              Brand Contact Information
            </h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">
                Support Phone
              </label>
              <input
                type="text"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="w-full border border-neutral-300 px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">
                Support Email
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full border border-neutral-300 px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">
                WhatsApp Number
              </label>
              <input
                type="text"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full border border-neutral-300 px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">
                Studio / Dispatch Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full border border-neutral-300 px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
              />
            </div>
          </div>

          {/* Social Links */}
          <div className="border border-neutral-200 bg-white p-6 lg:col-span-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-900">
              Social Channels & Direct Messaging URLs
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(Object.keys(socialLinks) as Array<keyof SocialLinksConfig>).map((key) => (
                <div key={key}>
                  <label className="mb-1 block text-xs font-semibold capitalize text-neutral-700">
                    {key} URL
                  </label>
                  <input
                    type="text"
                    value={socialLinks[key]}
                    onChange={(e) =>
                      setSocialLinks((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    placeholder={`https://${key}.com/...`}
                    className="w-full border border-neutral-300 px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
