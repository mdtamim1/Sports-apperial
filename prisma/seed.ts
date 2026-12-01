import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const LEGACY_DEMO_SLUGS = [
  'gs-apex-pro-aero-flex-track-jacket',
  'gs-pro-aero-performance-match-jersey',
  'gs-velocity-tech-fleece-training-hoodie',
  'gs-striker-tapered-track-joggers',
  'gs-activedry-compression-training-tee',
];

async function main() {
  console.log('--- Seeding Gazi Sports 24 Apparel (GS Apparel) Hoodie Collection ---');

  // Remove legacy non-hoodie demo products if present
  await prisma.product.deleteMany({
    where: { slug: { in: LEGACY_DEMO_SLUGS } },
  });

  // 1. Signature Featured Product: GS Apex Pro Half-Zip Tech Hoodie
  const signatureProduct = await prisma.product.upsert({
    where: { slug: 'gs-apex-pro-half-zip-tech-hoodie' },
    update: {
      name: 'GS Apex Pro Half-Zip Tech Hoodie',
      shortDescription:
        '340 GSM insulated tech-fleece half-zip athletic hoodie with articulated raglan shoulders, crimson core body panel, and contoured 3-panel scuba hood.',
      description:
        'Engineered for high-output warmups and elevated streetwear presence, the GS Apex Pro Half-Zip Tech Hoodie pairs brushed double-knit tech-fleece with an articulated raglan shoulder silhouette. Built with a smooth reverse-coil half-zipper, structured storm hood, and reinforced rib-knit cuffs.',
      price: 1650,
      comparePrice: 2200,
      sku: 'GS-APX-HOD-01',
      status: 'ACTIVE',
      isTrending: true,
      trendingOrder: 0,
      fabric: '72% Combed Cotton, 28% Technical Spacer Fleece (340 GSM Quick-Dry)',
      fit: 'Athletic tapered silhouette engineered with articulated raglan sleeves for unrestricted upper-body mobility.',
      care: 'Machine wash cold gentle cycle. Do not use fabric softener. Hang dry away from direct heat.',
      cutDrape: 'Articulated Athletic Raglan Cut',
      hardware: 'Matte Reverse-Coil Half Zipper, Structured 3-Panel Scuba Hood',
      fitBadge: 'Athletic Fit',
    },
    create: {
      name: 'GS Apex Pro Half-Zip Tech Hoodie',
      slug: 'gs-apex-pro-half-zip-tech-hoodie',
      shortDescription:
        '340 GSM insulated tech-fleece half-zip athletic hoodie with articulated raglan shoulders, crimson core body panel, and contoured 3-panel scuba hood.',
      description:
        'Engineered for high-output warmups and elevated streetwear presence, the GS Apex Pro Half-Zip Tech Hoodie pairs brushed double-knit tech-fleece with an articulated raglan shoulder silhouette. Built with a smooth reverse-coil half-zipper, structured storm hood, and reinforced rib-knit cuffs.',
      price: 1650,
      comparePrice: 2200,
      sku: 'GS-APX-HOD-01',
      status: 'ACTIVE',
      isTrending: true,
      trendingOrder: 0,
      fabric: '72% Combed Cotton, 28% Technical Spacer Fleece (340 GSM Quick-Dry)',
      fit: 'Athletic tapered silhouette engineered with articulated raglan sleeves for unrestricted upper-body mobility.',
      care: 'Machine wash cold gentle cycle. Do not use fabric softener. Hang dry away from direct heat.',
      cutDrape: 'Articulated Athletic Raglan Cut',
      hardware: 'Matte Reverse-Coil Half Zipper, Structured 3-Panel Scuba Hood',
      fitBadge: 'Athletic Fit',
      images: {
        create: [
          {
            url: '/images/products/apex-hoodie-crimson.webp',
            alt: 'GS Apex Pro Half-Zip Tech Hoodie — Crimson Core Front View',
            position: 0,
            isPrimary: true,
            colorHex: '#7A1726',
          },
          {
            url: '/images/products/apex-hoodie-detail.webp',
            alt: 'GS Apex Pro Half-Zip Tech Hoodie — Hood & Half-Zip Detail',
            position: 1,
            isPrimary: false,
          },
          {
            url: '/images/products/apex-hoodie-full.webp',
            alt: 'GS Apex Pro Half-Zip Tech Hoodie — Full Outfit Silhouette',
            position: 2,
            isPrimary: false,
          },
          {
            url: '/images/products/apex-hoodie-cobalt.webp',
            alt: 'GS Apex Pro Half-Zip Tech Hoodie — Cobalt Pulse',
            position: 3,
            isPrimary: false,
            colorHex: '#1D4ED8',
          },
          {
            url: '/images/products/apex-hoodie-olive.webp',
            alt: 'GS Apex Pro Half-Zip Tech Hoodie — Tactical Olive',
            position: 4,
            isPrimary: false,
            colorHex: '#3B5E3C',
          },
          {
            url: '/images/products/apex-hoodie-obsidian.webp',
            alt: 'GS Apex Pro Half-Zip Tech Hoodie — Obsidian Black',
            position: 5,
            isPrimary: false,
            colorHex: '#171718',
          },
        ],
      },
      variants: {
        create: [
          { size: 'M', color: 'Crimson Core', colorHex: '#7A1726', sku: 'GS-APX-HOD-01-M-CRM', stock: 18 },
          { size: 'L', color: 'Crimson Core', colorHex: '#7A1726', sku: 'GS-APX-HOD-01-L-CRM', stock: 22 },
          { size: 'XL', color: 'Crimson Core', colorHex: '#7A1726', sku: 'GS-APX-HOD-01-XL-CRM', stock: 14 },
          { size: 'M', color: 'Cobalt Pulse', colorHex: '#1D4ED8', sku: 'GS-APX-HOD-01-M-CBL', stock: 12 },
          { size: 'L', color: 'Cobalt Pulse', colorHex: '#1D4ED8', sku: 'GS-APX-HOD-01-L-CBL', stock: 15 },
          { size: 'XL', color: 'Cobalt Pulse', colorHex: '#1D4ED8', sku: 'GS-APX-HOD-01-XL-CBL', stock: 9 },
          { size: 'M', color: 'Tactical Olive', colorHex: '#3B5E3C', sku: 'GS-APX-HOD-01-M-OLV', stock: 10 },
          { size: 'L', color: 'Tactical Olive', colorHex: '#3B5E3C', sku: 'GS-APX-HOD-01-L-OLV', stock: 14 },
          { size: 'M', color: 'Obsidian Black', colorHex: '#171718', sku: 'GS-APX-HOD-01-M-OBS', stock: 16 },
          { size: 'L', color: 'Obsidian Black', colorHex: '#171718', sku: 'GS-APX-HOD-01-L-OBS', stock: 20 },
          { size: 'XL', color: 'Obsidian Black', colorHex: '#171718', sku: 'GS-APX-HOD-01-XL-OBS', stock: 11 },
        ],
      },
    },
  });

  // 2. Trending Product: GS Velocity Cobalt Raglan Scuba Hoodie
  await prisma.product.upsert({
    where: { slug: 'gs-velocity-cobalt-raglan-scuba-hoodie' },
    update: {},
    create: {
      name: 'GS Velocity Cobalt Raglan Scuba Hoodie',
      slug: 'gs-velocity-cobalt-raglan-scuba-hoodie',
      shortDescription:
        'Heavyweight 350 GSM fleece pullover hoodie with contrast cobalt raglan panels, concealed zip pockets, and aglet-tipped drawcords.',
      description:
        'Built for early-morning track sessions and sharp everyday layering, the GS Velocity Raglan Scuba Hoodie combines a deep obsidian brushed fleece torso with contrast cobalt-blue shoulder panels, structured scuba hood, and lockable zippered side pockets.',
      price: 1790,
      comparePrice: 2300,
      sku: 'GS-VEL-HOD-02',
      status: 'ACTIVE',
      isTrending: true,
      trendingOrder: 1,
      fabric: '76% Combed Ringspun Cotton, 24% Technical Poly Fleece (350 GSM)',
      fit: 'Structured athletic relaxed fit with contoured shoulder paneling.',
      care: 'Machine wash cold inside out. Hang dry.',
      cutDrape: 'Contoured Raglan Scuba Cut',
      hardware: 'Concealed Side Zip Pockets, Metal-Tipped Drawcords',
      fitBadge: 'True to Size',
      images: {
        create: [
          {
            url: '/images/products/apex-hoodie-cobalt.webp',
            alt: 'GS Velocity Cobalt Raglan Scuba Hoodie — Midnight Cobalt',
            position: 0,
            isPrimary: true,
            colorHex: '#223E63',
          },
          {
            url: '/images/products/cobalt-hoodie-detail.webp',
            alt: 'GS Velocity Cobalt Raglan Scuba Hoodie — Collar & Sleeve Detail',
            position: 1,
            isPrimary: false,
          },
          {
            url: '/images/products/crimson-raglan-hoodie.webp',
            alt: 'GS Velocity Raglan Scuba Hoodie — Crimson Burgundy',
            position: 2,
            isPrimary: false,
            colorHex: '#7E1729',
          },
          {
            url: '/images/products/apex-hoodie-obsidian.webp',
            alt: 'GS Velocity Raglan Scuba Hoodie — Obsidian Black',
            position: 3,
            isPrimary: false,
            colorHex: '#171718',
          },
        ],
      },
      variants: {
        create: [
          { size: 'M', color: 'Midnight Cobalt', colorHex: '#223E63', sku: 'GS-VEL-HOD-02-M-CBL', stock: 18 },
          { size: 'L', color: 'Midnight Cobalt', colorHex: '#223E63', sku: 'GS-VEL-HOD-02-L-CBL', stock: 22 },
          { size: 'XL', color: 'Midnight Cobalt', colorHex: '#223E63', sku: 'GS-VEL-HOD-02-XL-CBL', stock: 14 },
          { size: 'M', color: 'Crimson Burgundy', colorHex: '#7E1729', sku: 'GS-VEL-HOD-02-M-CRM', stock: 15 },
          { size: 'L', color: 'Crimson Burgundy', colorHex: '#7E1729', sku: 'GS-VEL-HOD-02-L-CRM', stock: 19 },
          { size: 'M', color: 'Obsidian Black', colorHex: '#171718', sku: 'GS-VEL-HOD-02-M-OBS', stock: 16 },
          { size: 'L', color: 'Obsidian Black', colorHex: '#171718', sku: 'GS-VEL-HOD-02-L-OBS', stock: 20 },
        ],
      },
    },
  });

  // 3. Trending Product: GS Vanguard Tactical Olive Fleece Hoodie
  await prisma.product.upsert({
    where: { slug: 'gs-vanguard-tactical-olive-fleece-hoodie' },
    update: {},
    create: {
      name: 'GS Vanguard Tactical Olive Fleece Hoodie',
      slug: 'gs-vanguard-tactical-olive-fleece-hoodie',
      shortDescription:
        'Insulated tactical-olive raglan training hoodie with high-neck storm collar, heavyweight brushed fleece, and ribbed storm cuffs.',
      description:
        'Designed for outdoor conditioning and crisp winter layering, the Vanguard Tactical Olive Fleece Hoodie features a wrap-around high storm hood collar that blocks cold wind while maintaining clean athletic structure.',
      price: 1850,
      comparePrice: 2400,
      sku: 'GS-VAN-HOD-03',
      status: 'ACTIVE',
      isTrending: true,
      trendingOrder: 2,
      fabric: '72% Combed Cotton, 28% Heavyweight Spacer Fleece (360 GSM)',
      fit: 'Structured athletic fit with articulated raglan shoulder mobility.',
      care: 'Machine wash cold. Lay flat or hang dry.',
      cutDrape: 'Structured High-Collar Hoodie Cut',
      hardware: 'High-Neck Wind Collar, Aglet-Tipped Drawcords, Ribbed Cuffs',
      fitBadge: 'Athletic Fit',
      images: {
        create: [
          {
            url: '/images/products/apex-hoodie-olive.webp',
            alt: 'GS Vanguard Tactical Olive Fleece Hoodie — Front View',
            position: 0,
            isPrimary: true,
            colorHex: '#3B5E3C',
          },
          {
            url: '/images/products/olive-hoodie-detail.webp',
            alt: 'GS Vanguard Tactical Olive Fleece Hoodie — Collar Detail',
            position: 1,
            isPrimary: false,
          },
          {
            url: '/images/products/apex-hoodie-obsidian.webp',
            alt: 'GS Vanguard Fleece Hoodie — Obsidian Black',
            position: 2,
            isPrimary: false,
            colorHex: '#171718',
          },
        ],
      },
      variants: {
        create: [
          { size: 'M', color: 'Tactical Olive', colorHex: '#3B5E3C', sku: 'GS-VAN-HOD-03-M-OLV', stock: 14 },
          { size: 'L', color: 'Tactical Olive', colorHex: '#3B5E3C', sku: 'GS-VAN-HOD-03-L-OLV', stock: 18 },
          { size: 'XL', color: 'Tactical Olive', colorHex: '#3B5E3C', sku: 'GS-VAN-HOD-03-XL-OLV', stock: 10 },
          { size: 'M', color: 'Obsidian Black', colorHex: '#171718', sku: 'GS-VAN-HOD-03-M-OBS', stock: 12 },
          { size: 'L', color: 'Obsidian Black', colorHex: '#171718', sku: 'GS-VAN-HOD-03-L-OBS', stock: 16 },
        ],
      },
    },
  });

  // 4. Trending Product: GS Stealth Obsidian Tech-Fleece Hoodie
  await prisma.product.upsert({
    where: { slug: 'gs-stealth-obsidian-tech-fleece-hoodie' },
    update: {},
    create: {
      name: 'GS Stealth Obsidian Tech-Fleece Hoodie',
      slug: 'gs-stealth-obsidian-tech-fleece-hoodie',
      shortDescription:
        'Monochrome all-black technical fleece hoodie with tonal shoulder paneling, concealed zip side pockets, and minimal athletic silhouette.',
      description:
        'A stealth performance staple built for gym commutes, night runs, and minimal streetwear outfits. Crafted from ultra-soft 340 GSM double-knit fleece with tonal charcoal raglan panels and hidden zipper storage.',
      price: 1690,
      comparePrice: 2150,
      sku: 'GS-STL-HOD-04',
      status: 'ACTIVE',
      isTrending: true,
      trendingOrder: 3,
      fabric: '75% Combed Cotton, 25% Performance Interlock Fleece (340 GSM)',
      fit: 'Tailored athletic taper with clean waist rib.',
      care: 'Machine wash cold. Do not bleach.',
      cutDrape: 'Minimal Stealth Athletic Cut',
      hardware: 'Concealed Side Zip Pockets, Tonal Matte Drawcords',
      fitBadge: 'True to Size',
      images: {
        create: [
          {
            url: '/images/products/apex-hoodie-obsidian.webp',
            alt: 'GS Stealth Obsidian Tech-Fleece Hoodie — Obsidian Black',
            position: 0,
            isPrimary: true,
            colorHex: '#171718',
          },
          {
            url: '/images/products/arctic-slate-hoodie.webp',
            alt: 'GS Stealth Tech-Fleece Hoodie — Arctic Slate Contrast',
            position: 1,
            isPrimary: false,
            colorHex: '#64748B',
          },
          {
            url: '/images/products/apex-hoodie-full.webp',
            alt: 'GS Stealth Tech-Fleece Hoodie — Full Fit Reference',
            position: 2,
            isPrimary: false,
            colorHex: '#7A1726',
          },
        ],
      },
      variants: {
        create: [
          { size: 'M', color: 'Obsidian Black', colorHex: '#171718', sku: 'GS-STL-HOD-04-M-BLK', stock: 16 },
          { size: 'L', color: 'Obsidian Black', colorHex: '#171718', sku: 'GS-STL-HOD-04-L-BLK', stock: 22 },
          { size: 'XL', color: 'Obsidian Black', colorHex: '#171718', sku: 'GS-STL-HOD-04-XL-BLK', stock: 12 },
          { size: 'M', color: 'Arctic Slate', colorHex: '#64748B', sku: 'GS-STL-HOD-04-M-SLT', stock: 11 },
          { size: 'L', color: 'Arctic Slate', colorHex: '#64748B', sku: 'GS-STL-HOD-04-L-SLT', stock: 14 },
        ],
      },
    },
  });

  // 5. Trending Product: GS Crimson Crest Raglan Training Hoodie
  await prisma.product.upsert({
    where: { slug: 'gs-crimson-crest-raglan-training-hoodie' },
    update: {},
    create: {
      name: 'GS Crimson Crest Raglan Training Hoodie',
      slug: 'gs-crimson-crest-raglan-training-hoodie',
      shortDescription:
        'Signature deep crimson and obsidian raglan hoodie engineered with breathable spacer fleece and dual hidden security pockets.',
      description:
        'Combining GS Apparel signature crimson paneling with deep matte obsidian fleece, the Crimson Crest Raglan Training Hoodie delivers warmth, stretch recovery, and crisp athletic proportions from gym floor to street.',
      price: 1590,
      comparePrice: 1990,
      sku: 'GS-CRM-HOD-05',
      status: 'ACTIVE',
      isTrending: true,
      trendingOrder: 4,
      fabric: '72% Cotton, 28% Technical Spacer Fleece (330 GSM)',
      fit: 'Contoured athletic silhouette with clean structured drape.',
      care: 'Machine wash cold. Hang dry.',
      cutDrape: 'Ergonomic Raglan Athletic Fit',
      hardware: 'Double-Lined Hood, Concealed Zip Side Pockets',
      fitBadge: 'True to Size',
      images: {
        create: [
          {
            url: '/images/products/crimson-raglan-hoodie.webp',
            alt: 'GS Crimson Crest Raglan Training Hoodie — Crimson Burgundy',
            position: 0,
            isPrimary: true,
            colorHex: '#7E1729',
          },
          {
            url: '/images/products/arctic-slate-hoodie.webp',
            alt: 'GS Crimson Crest Raglan Training Hoodie — Arctic Slate',
            position: 1,
            isPrimary: false,
            colorHex: '#64748B',
          },
          {
            url: '/images/products/apex-hoodie-detail.webp',
            alt: 'GS Crimson Crest Hoodie — Fleece Texture Detail',
            position: 2,
            isPrimary: false,
          },
        ],
      },
      variants: {
        create: [
          { size: 'M', color: 'Crimson Burgundy', colorHex: '#7E1729', sku: 'GS-CRM-HOD-05-M-CRM', stock: 19 },
          { size: 'L', color: 'Crimson Burgundy', colorHex: '#7E1729', sku: 'GS-CRM-HOD-05-L-CRM', stock: 25 },
          { size: 'XL', color: 'Crimson Burgundy', colorHex: '#7E1729', sku: 'GS-CRM-HOD-05-XL-CRM', stock: 14 },
          { size: 'M', color: 'Arctic Slate', colorHex: '#64748B', sku: 'GS-CRM-HOD-05-M-SLT', stock: 12 },
          { size: 'L', color: 'Arctic Slate', colorHex: '#64748B', sku: 'GS-CRM-HOD-05-L-SLT', stock: 16 },
        ],
      },
    },
  });

  console.log('--- Updating Site Settings for Hoodie Showcase ---');
  const hoodieGalleryJson = JSON.stringify([
    { id: '1', title: 'Front View', image: '/images/products/apex-hoodie-crimson.webp' },
    { id: '2', title: 'Texture & Detail', image: '/images/products/apex-hoodie-detail.webp' },
    { id: '3', title: 'Silhouette Fit', image: '/images/products/apex-hoodie-full.webp' },
  ]);

  const existingSettings = await prisma.siteSetting.findFirst();
  if (!existingSettings) {
    await prisma.siteSetting.create({
      data: {
        featuredProductId: signatureProduct.id,
        announcementText:
          'FREE EXPRESS SHIPPING ACROSS BANGLADESH ON ORDERS OVER ৳3,000 | CASH ON DELIVERY AVAILABLE NATIONWIDE · 7-DAY EXCHANGE | USE CODE GS24 FOR 10% OFF',
        freeDeliveryMin: 3000,
        contactPhone: '01700-000024',
        contactEmail: 'support@gazisports24.com',
        whatsapp: '01700-000024',
        address: 'Dhaka, Bangladesh',
        socialLinks: JSON.stringify({
          facebook: 'https://facebook.com/gsapparel',
          instagram: 'https://instagram.com/gsapparel',
          tiktok: 'https://tiktok.com/@gsapparel',
          youtube: '',
          whatsapp: 'https://wa.me/8801700000024',
          messenger: '',
        }),
        deliveryCharges: JSON.stringify({
          insideDhaka: 70,
          outsideDhaka: 130,
        }),
        heroTagline: 'Engineered for Champions. Built to Move.',
        heroBackgroundWord: 'GS APPAREL',
        heroModelImage: '/images/hero-model.png',
        trendingMarqueeText: 'BEST OF GS APPAREL • PERFORMANCE HOODIE DROP',
        manifestoLine1: 'Engineered for Champions.',
        manifestoLine2: 'Performance Hoodies, Built Exceptional.',
        galleryStripJson: hoodieGalleryJson,
        trendingBannerJson: JSON.stringify({
          mediaType: 'image',
          imageUrl: '/images/gs-collection-banner.jpg',
          videoUrl: '',
          linkUrl: '/trending',
          buttonText: 'Explore Collection',
        }),
      },
    });
  } else {
    await prisma.siteSetting.update({
      where: { id: existingSettings.id },
      data: {
        featuredProductId: signatureProduct.id,
        heroModelImage: '/images/hero-model.png',
        galleryStripJson: hoodieGalleryJson,
        trendingMarqueeText: 'BEST OF GS APPAREL • PERFORMANCE HOODIE DROP',
        manifestoLine2: 'Performance Hoodies, Built Exceptional.',
      },
    });
  }

  console.log('--- Ensuring Admin User ---');
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@gsapparel.com';
  const existingAdmin = await prisma.adminUser.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('Admin@GS24', 10);
    await prisma.adminUser.create({
      data: {
        email: adminEmail,
        name: 'GS Apparel Owner',
        passwordHash: hashedPassword,
        role: 'OWNER',
        isActive: true,
        displayColor: '#6366f1',
        permissions: JSON.stringify({
          dashboard: true,
          orders: true,
          products: true,
          customers: true,
          settings: true,
          analytics: true,
        }),
      },
    });
  }

  console.log('✓ Gazi Sports 24 Apparel hoodie database seeded cleanly!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
