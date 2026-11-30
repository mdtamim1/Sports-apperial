import React from 'react';
import { getSiteSettings } from '@/lib/services/settings.service';
import { FooterContent } from './FooterContent';

export async function Footer() {
  const settings = await getSiteSettings();

  let socialLinks = {
    facebook: 'https://facebook.com/gsapparel',
    instagram: 'https://instagram.com/gsapparel',
    tiktok: 'https://tiktok.com/@gsapparel',
    whatsapp: 'https://wa.me/8801700000024',
    messenger: '',
  };

  if (settings.socialLinks) {
    try {
      socialLinks = { ...socialLinks, ...JSON.parse(settings.socialLinks) };
    } catch {
      // Ignore
    }
  }

  return (
    <FooterContent
      contactPhone={settings.contactPhone}
      contactEmail={settings.contactEmail}
      whatsapp={settings.whatsapp}
      address={settings.address}
      socialLinks={socialLinks}
    />
  );
}
