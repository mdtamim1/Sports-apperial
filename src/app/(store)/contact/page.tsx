import React from 'react';
import type { Metadata } from 'next';
import { Phone, Mail, MapPin, MessageCircle, Clock } from 'lucide-react';
import { getSiteSettings } from '@/lib/services/settings.service';
import { BRAND, SITE_URL } from '@/lib/constants/site';
import { ContactForm } from './ContactForm';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Contact Concierge',
  description: `Reach the ${BRAND.fullName} (${BRAND.shortName}) support team for sizing guidance, bulk club kits, order tracking, or exchanges across Bangladesh.`,
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const phone = settings.contactPhone || BRAND.defaultPhone;
  const email = settings.contactEmail || BRAND.defaultEmail;
  const whatsapp = settings.whatsapp || BRAND.defaultWhatsapp;
  const address = settings.address || BRAND.defaultAddress;
  const cleanWhatsappDigits = whatsapp.replace(/[^\d]/g, '').replace(/^0/, '880');

  return (
    <div className="bg-cream text-ink">
      <section className="border-b border-line px-5 py-12 sm:px-8 sm:py-16 lg:px-14">
        <div className="mx-auto max-w-[1200px]">
          <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-brand">
            {BRAND.shortName} &middot; Customer Support
          </p>
          <h1 className="mt-2 text-3xl font-extrabold uppercase tracking-tight sm:text-5xl">
            Get In Touch
          </h1>
          <p className="mt-3 max-w-xl text-xs leading-relaxed text-muted sm:text-sm">
            Questions about athletic sizing, team kit bulk orders, courier dispatch, or 7-day
            exchanges? Our concierge desk responds quickly via WhatsApp, phone, or email.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="border border-line bg-surface p-6">
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand" />
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider">Hotline</h2>
                  <a
                    href={`tel:${phone}`}
                    className="mt-1 block text-sm font-semibold text-ink hover:text-brand"
                  >
                    {phone}
                  </a>
                </div>
              </div>
            </div>

            <div className="border border-line bg-surface p-6">
              <div className="flex items-start gap-3">
                <MessageCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-700" />
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider">WhatsApp Concierge</h2>
                  <a
                    href={`https://wa.me/${cleanWhatsappDigits}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 block text-sm font-semibold text-ink hover:text-brand"
                  >
                    {whatsapp}
                  </a>
                </div>
              </div>
            </div>

            <div className="border border-line bg-surface p-6">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 flex-shrink-0 text-ink" />
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider">Email Support</h2>
                  <a
                    href={`mailto:${email}`}
                    className="mt-1 block text-sm font-semibold text-ink hover:text-brand"
                  >
                    {email}
                  </a>
                </div>
              </div>
            </div>

            <div className="border border-line bg-surface p-6">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-ink" />
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider">Studio & Dispatch</h2>
                  <p className="mt-1 text-sm font-medium text-ink">{address}</p>
                </div>
              </div>
            </div>

            <div className="border border-line bg-surface p-6">
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 flex-shrink-0 text-ink" />
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider">Support Hours</h2>
                  <p className="mt-1 text-xs text-muted">
                    Saturday – Thursday: 10:00 AM – 10:00 PM BST
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="border border-line bg-surface p-6 sm:p-8">
              <h2 className="border-b border-line pb-4 text-sm font-bold uppercase tracking-wider">
                Send a Message
              </h2>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
