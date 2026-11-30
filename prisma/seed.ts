import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Seeding Gazi Sports 24 Apparel (GS Apparel) ---');

  // 1. Signature Featured Product: GS Apex Pro Aero-Flex Track Jacket
  const signatureProduct = await prisma.product.upsert({
    where: { slug: 'gs-apex-pro-aero-flex-track-jacket' },
    update: {
      name: 'GS Apex Pro Aero-Flex Track Jacket',
      shortDescription:
        '4-way stretch technical athletic track jacket with moisture-wicking interlock weave, raglan speed panels, and locked YKK zip closure.',
      description:
        'Engineered for high-output training and elevated athletic street presence, the GS Apex Pro Aero-Flex Track Jacket pairs breathable double-knit interlock jersey with articulated raglan sleeve paneling. Built with reinforced flatlock seams, stand-up wind-guard collar, and secure zippered side pockets.',
      price: 1650,
      comparePrice: 2200,
      sku: 'GS-APX-TRK-01',
      status: 'ACTIVE',
      isTrending: true,
      trendingOrder: 0,
      fabric: '88% Technical Micro-Polyester, 12% Elastane Interlock (260 GSM Quick-Dry)',
      fit: 'Athletic tapered silhouette engineered with articulated raglan shoulders for unrestricted arm mobility during warmups and training.',
      care: 'Machine wash cold gentle cycle. Do not use fabric softener. Hang dry away from direct heat.',
      cutDrape: 'Articulated Athletic Raglan Cut',
      hardware: 'Matte YKK Reverse-Coil Lock Zippers, Stand Wind Collar',
      fitBadge: 'Athletic Fit',
    },
    create: {
      name: 'GS Apex Pro Aero-Flex Track Jacket',
      slug: 'gs-apex-pro-aero-flex-track-jacket',
      shortDescription:
        '4-way stretch technical athletic track jacket with moisture-wicking interlock weave, raglan speed panels, and locked YKK zip closure.',
      description:
        'Engineered for high-output training and elevated athletic street presence, the GS Apex Pro Aero-Flex Track Jacket pairs breathable double-knit interlock jersey with articulated raglan sleeve paneling. Built with reinforced flatlock seams, stand-up wind-guard collar, and secure zippered side pockets.',
      price: 1650,
      comparePrice: 2200,
      sku: 'GS-APX-TRK-01',
      status: 'ACTIVE',
      isTrending: true,
      trendingOrder: 0,
      fabric: '88% Technical Micro-Polyester, 12% Elastane Interlock (260 GSM Quick-Dry)',
      fit: 'Athletic tapered silhouette engineered with articulated raglan shoulders for unrestricted arm mobility during warmups and training.',
      care: 'Machine wash cold gentle cycle. Do not use fabric softener. Hang dry away from direct heat.',
      cutDrape: 'Articulated Athletic Raglan Cut',
      hardware: 'Matte YKK Reverse-Coil Lock Zippers, Stand Wind Collar',
      fitBadge: 'Athletic Fit',
      images: {
        create: [
          {
            url: '/images/products/apex-track-front.webp',
            alt: 'GS Apex Pro Aero-Flex Track Jacket — Crimson Core Front View',
            position: 0,
            isPrimary: true,
            colorHex: '#7A1726',
          },
          {
            url: '/images/products/apex-track-detail.webp',
            alt: 'GS Apex Pro Aero-Flex Track Jacket — Raglan Seam & Collar Detail',
            position: 1,
            isPrimary: false,
          },
          {
            url: '/images/products/apex-track-full.webp',
            alt: 'GS Apex Pro Aero-Flex Track Jacket — Full Kit Silhouette',
            position: 2,
            isPrimary: false,
          },
          {
            url: '/images/products/apex-track-cobalt.webp',
            alt: 'GS Apex Pro Aero-Flex Track Jacket — Cobalt Pulse',
            position: 3,
            isPrimary: false,
            colorHex: '#1D4ED8',
          },
          {
            url: '/images/products/apex-track-olive.webp',
            alt: 'GS Apex Pro Aero-Flex Track Jacket — Tactical Olive',
            position: 4,
            isPrimary: false,
            colorHex: '#3B5E3C',
          },
          {
            url: '/images/products/apex-track-obsidian.webp',
            alt: 'GS Apex Pro Aero-Flex Track Jacket — Obsidian Black',
            position: 5,
            isPrimary: false,
            colorHex: '#171718',
          },
        ],
      },
      variants: {
        create: [
          { size: 'M', color: 'Crimson Core', colorHex: '#7A1726', sku: 'GS-APX-TRK-01-M-CRM', stock: 18 },
          { size: 'L', color: 'Crimson Core', colorHex: '#7A1726', sku: 'GS-APX-TRK-01-L-CRM', stock: 22 },
          { size: 'XL', color: 'Crimson Core', colorHex: '#7A1726', sku: 'GS-APX-TRK-01-XL-CRM', stock: 14 },
          { size: 'M', color: 'Cobalt Pulse', colorHex: '#1D4ED8', sku: 'GS-APX-TRK-01-M-CBL', stock: 12 },
          { size: 'L', color: 'Cobalt Pulse', colorHex: '#1D4ED8', sku: 'GS-APX-TRK-01-L-CBL', stock: 15 },
          { size: 'XL', color: 'Cobalt Pulse', colorHex: '#1D4ED8', sku: 'GS-APX-TRK-01-XL-CBL', stock: 9 },
          { size: 'M', color: 'Tactical Olive', colorHex: '#3B5E3C', sku: 'GS-APX-TRK-01-M-OLV', stock: 10 },
          { size: 'L', color: 'Tactical Olive', colorHex: '#3B5E3C', sku: 'GS-APX-TRK-01-L-OLV', stock: 14 },
          { size: 'M', color: 'Obsidian Black', colorHex: '#171718', sku: 'GS-APX-TRK-01-M-OBS', stock: 16 },
          { size: 'L', color: 'Obsidian Black', colorHex: '#171718', sku: 'GS-APX-TRK-01-L-OBS', stock: 20 },
          { size: 'XL', color: 'Obsidian Black', colorHex: '#171718', sku: 'GS-APX-TRK-01-XL-OBS', stock: 11 },
        ],
      },
    },
  });

  // 2. Trending Product: GS Pro-Aero Performance Match Jersey
  await prisma.product.upsert({
    where: { slug: 'gs-pro-aero-performance-match-jersey' },
    update: {},
    create: {
      name: 'GS Pro-Aero Performance Match Jersey',
      slug: 'gs-pro-aero-performance-match-jersey',
      shortDescription:
        'Ultra-lightweight micro-mesh sports jersey engineered for maximum airflow and match-day agility.',
      description:
        'Designed for intense pitch sessions, gym circuits, and stadium style. Constructed from featherweight breathable micro-mesh with laser-perforated side ventilation zones and sweat-wicking yarn finish.',
      price: 950,
      comparePrice: 1250,
      sku: 'GS-PRO-JER-02',
      status: 'ACTIVE',
      isTrending: true,
      trendingOrder: 1,
      fabric: '100% AeroMesh Dry-Fit Polyester (155 GSM Ultra-Light)',
      fit: 'Tailored athletic cut with contoured raglan sleeves for zero chafing.',
      care: 'Cold wash inside out. Line dry only.',
      cutDrape: 'Contoured Pro Match Cut',
      hardware: 'Ribbed Athletic Crew Collar, Heat-Sealed GS Shield Crest',
      fitBadge: 'True to Size',
      images: {
        create: [
          {
            url: '/images/products/pro-aero-crimson.webp',
            alt: 'GS Pro-Aero Performance Match Jersey — Crimson Core',
            position: 0,
            isPrimary: true,
            colorHex: '#7E1729',
          },
          {
            url: '/images/products/pro-aero-obsidian.webp',
            alt: 'GS Pro-Aero Performance Match Jersey — Obsidian Black',
            position: 1,
            isPrimary: false,
            colorHex: '#171718',
          },
          {
            url: '/images/products/pro-aero-arctic.webp',
            alt: 'GS Pro-Aero Performance Match Jersey — Arctic Cream',
            position: 2,
            isPrimary: false,
            colorHex: '#F4F4E6',
          },
          {
            url: '/images/products/pro-aero-cobalt.webp',
            alt: 'GS Pro-Aero Performance Match Jersey — Midnight Cobalt',
            position: 3,
            isPrimary: false,
            colorHex: '#223E63',
          },
        ],
      },
      variants: {
        create: [
          { size: 'M', color: 'Crimson Core', colorHex: '#7E1729', sku: 'GS-PRO-JER-02-M-CRM', stock: 20 },
          { size: 'L', color: 'Crimson Core', colorHex: '#7E1729', sku: 'GS-PRO-JER-02-L-CRM', stock: 24 },
          { size: 'XL', color: 'Crimson Core', colorHex: '#7E1729', sku: 'GS-PRO-JER-02-XL-CRM', stock: 15 },
          { size: 'M', color: 'Obsidian Black', colorHex: '#171718', sku: 'GS-PRO-JER-02-M-OBS', stock: 18 },
          { size: 'L', color: 'Obsidian Black', colorHex: '#171718', sku: 'GS-PRO-JER-02-L-OBS', stock: 20 },
          { size: 'M', color: 'Arctic Cream', colorHex: '#F4F4E6', sku: 'GS-PRO-JER-02-M-ARC', stock: 12 },
          { size: 'L', color: 'Arctic Cream', colorHex: '#F4F4E6', sku: 'GS-PRO-JER-02-L-ARC', stock: 14 },
          { size: 'XL', color: 'Midnight Cobalt', colorHex: '#223E63', sku: 'GS-PRO-JER-02-XL-CBL', stock: 10 },
        ],
      },
    },
  });

  // 3. Trending Product: GS Velocity Tech-Fleece Training Hoodie
  await prisma.product.upsert({
    where: { slug: 'gs-velocity-tech-fleece-training-hoodie' },
    update: {},
    create: {
      name: 'GS Velocity Tech-Fleece Training Hoodie',
      slug: 'gs-velocity-tech-fleece-training-hoodie',
      shortDescription:
        'Heavyweight insulated scuba-hood training pullover with structured warmth and crimson detail cords.',
      description:
        'Built for early-morning track runs and cool-weather recovery, the Velocity Tech-Fleece Hoodie delivers lightweight thermal retention without bulk, featuring a contoured 3-panel hood and reinforced kangaroo pocket.',
      price: 1850,
      comparePrice: 2400,
      sku: 'GS-VEL-HOD-03',
      status: 'ACTIVE',
      isTrending: true,
      trendingOrder: 2,
      fabric: '72% Combed Cotton, 28% Technical Spacer Fleece (340 GSM)',
      fit: 'Structured athletic relaxed fit with articulated shoulder mobility.',
      care: 'Machine wash cold. Lay flat or hang dry.',
      cutDrape: 'Structured Athletic Hoodie Cut',
      hardware: 'Aglet-Tipped Crimson Drawcords, Ribbed Storm Cuffs',
      fitBadge: 'Athletic Fit',
      images: {
        create: [
          {
            url: '/images/products/velocity-hoodie.webp',
            alt: 'GS Velocity Tech-Fleece Training Hoodie',
            position: 0,
            isPrimary: true,
            colorHex: '#19191B',
          },
          {
            url: '/images/products/apex-track-detail.webp',
            alt: 'GS Velocity Tech-Fleece Detail',
            position: 1,
            isPrimary: false,
          },
        ],
      },
      variants: {
        create: [
          { size: 'M', color: 'Obsidian Charcoal', colorHex: '#19191B', sku: 'GS-VEL-HOD-03-M-OBS', stock: 14 },
          { size: 'L', color: 'Obsidian Charcoal', colorHex: '#19191B', sku: 'GS-VEL-HOD-03-L-OBS', stock: 18 },
          { size: 'XL', color: 'Obsidian Charcoal', colorHex: '#19191B', sku: 'GS-VEL-HOD-03-XL-OBS', stock: 10 },
        ],
      },
    },
  });

  // 4. Trending Product: GS Striker Tapered Track Joggers
  await prisma.product.upsert({
    where: { slug: 'gs-striker-tapered-track-joggers' },
    update: {},
    create: {
      name: 'GS Striker Tapered Track Joggers',
      slug: 'gs-striker-tapered-track-joggers',
      shortDescription:
        'Tapered athletic joggers with articulated knee seams, deep zip pockets, and high-stretch comfort.',
      description:
        'Engineered to move through sprints, lifts, and daily travel. Features concealed zippered side pockets to keep essentials locked in during high-intensity motion and tapered ankle cuffs.',
      price: 1290,
      comparePrice: 1650,
      sku: 'GS-STR-JOG-04',
      status: 'ACTIVE',
      isTrending: true,
      trendingOrder: 3,
      fabric: '90% Performance Poly-Twill, 10% Spandex 4-Way Stretch',
      fit: 'Slim athletic taper from thigh to ankle with gusseted crotch for full mobility.',
      care: 'Machine wash cold. Do not bleach.',
      cutDrape: 'Tapered Performance Fit',
      hardware: 'Concealed Zip Pockets, High-Tension Elastic Drawstring Waist',
      fitBadge: 'True to Size',
      images: {
        create: [
          {
            url: '/images/products/striker-joggers.webp',
            alt: 'GS Striker Tapered Track Joggers',
            position: 0,
            isPrimary: true,
            colorHex: '#1C1D20',
          },
          {
            url: '/images/products/apex-track-full.webp',
            alt: 'GS Striker Tapered Track Joggers Full Outfit',
            position: 1,
            isPrimary: false,
          },
        ],
      },
      variants: {
        create: [
          { size: 'M', color: 'Graphite Black', colorHex: '#1C1D20', sku: 'GS-STR-JOG-04-M-BLK', stock: 16 },
          { size: 'L', color: 'Graphite Black', colorHex: '#1C1D20', sku: 'GS-STR-JOG-04-L-BLK', stock: 22 },
          { size: 'XL', color: 'Graphite Black', colorHex: '#1C1D20', sku: 'GS-STR-JOG-04-XL-BLK', stock: 12 },
        ],
      },
    },
  });

  // 5. Trending Product: GS ActiveDry Compression Training Tee
  await prisma.product.upsert({
    where: { slug: 'gs-activedry-compression-training-tee' },
    update: {},
    create: {
      name: 'GS ActiveDry Compression Training Tee',
      slug: 'gs-activedry-compression-training-tee',
      shortDescription:
        'Breathable athletic training tee with rapid sweat evaporation and flatlock shoulder ergonomics.',
      description:
        'A daily performance staple engineered for gym sessions, running, and warm-weather sports. Rapid-wicking weave pulls moisture away from the skin to keep you dry under heavy load.',
      price: 790,
      comparePrice: 1050,
      sku: 'GS-ACT-TEE-05',
      status: 'ACTIVE',
      isTrending: true,
      trendingOrder: 4,
      fabric: '92% Micro-Polyester ActiveDry, 8% Elastane',
      fit: 'Contoured athletic silhouette with clean chest drape.',
      care: 'Machine wash cold. Quick-dry hang.',
      cutDrape: 'Ergonomic Athletic Fit',
      hardware: 'Flatlock Anti-Chafe Seams, High-Density GS Crest',
      fitBadge: 'True to Size',
      images: {
        create: [
          {
            url: '/images/products/activedry-tee.webp',
            alt: 'GS ActiveDry Compression Training Tee',
            position: 0,
            isPrimary: true,
            colorHex: '#28362B',
          },
          {
            url: '/images/products/pro-aero-obsidian.webp',
            alt: 'GS ActiveDry Training Tee Alternate View',
            position: 1,
            isPrimary: false,
            colorHex: '#171718',
          },
        ],
      },
      variants: {
        create: [
          { size: 'M', color: 'Tactical Olive', colorHex: '#28362B', sku: 'GS-ACT-TEE-05-M-OLV', stock: 19 },
          { size: 'L', color: 'Tactical Olive', colorHex: '#28362B', sku: 'GS-ACT-TEE-05-L-OLV', stock: 25 },
          { size: 'XL', color: 'Tactical Olive', colorHex: '#28362B', sku: 'GS-ACT-TEE-05-XL-OLV', stock: 14 },
        ],
      },
    },
  });

  console.log('--- Ensuring Site Settings ---');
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
        trendingMarqueeText: 'BEST OF GS APPAREL • PERFORMANCE SPORTSWEAR',
        manifestoLine1: 'Engineered for Champions.',
        manifestoLine2: 'Performance Gear, Built Exceptional.',
        galleryStripJson: JSON.stringify([
          { id: '1', title: 'Front View', image: '/images/products/apex-track-front.webp' },
          { id: '2', title: 'Texture & Detail', image: '/images/products/apex-track-detail.webp' },
          { id: '3', title: 'Silhouette Fit', image: '/images/products/apex-track-full.webp' },
        ]),
        trendingBannerJson: JSON.stringify({
          mediaType: 'image',
          imageUrl: '/images/gs-collection-banner.jpg',
          videoUrl: '',
          linkUrl: '/trending',
          buttonText: 'Explore Collection',
        }),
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

  console.log('✓ Gazi Sports 24 Apparel database seeded cleanly!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
