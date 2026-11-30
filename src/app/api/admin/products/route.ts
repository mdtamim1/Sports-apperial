import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { verifyAdminAccess } from '@/lib/permissions';
import { invalidateAllProductCaches, revalidateStorefront } from '@/lib/cache';
import { createAuditLog } from '@/lib/services/audit.service';
import { getSiteSettings, updateSiteSettings } from '@/lib/services/settings.service';
import { BRAND } from '@/lib/constants/site';

export const dynamic = 'force-dynamic';

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function generateSku(name: string): string {
  const words = name
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const code = words
    .slice(0, 3)
    .map((w) => w.substring(0, 3).toUpperCase())
    .join('-');
  const suffix = Math.floor(100 + Math.random() * 900);
  return `${BRAND.orderPrefix}-${code || 'GEAR'}-${suffix}`;
}

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAdminAccess('products');
    if (!auth.authorized) {
      return NextResponse.json(
        {
          success: false,
          error:
            auth.reason === 'forbidden'
              ? 'Forbidden: Products permission required'
              : 'Unauthorized',
        },
        { status: auth.reason === 'forbidden' ? 403 : 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search')?.trim() || '';
    const status = searchParams.get('status') || 'ALL';
    const trending = searchParams.get('trending');

    const whereClause: Record<string, unknown> = {};
    if (status !== 'ALL') {
      whereClause.status = status;
    }
    if (trending === 'true') {
      whereClause.isTrending = true;
    }
    if (search) {
      whereClause.OR = [{ name: { contains: search } }, { sku: { contains: search } }];
    }

    const products = await db.product.findMany({
      where: whereClause,
      include: {
        images: { orderBy: { position: 'asc' } },
        variants: true,
      },
      orderBy: [{ isTrending: 'desc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json({ success: true, products });
  } catch (error) {
    console.error('Failed to list products:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve products' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAdminAccess('products');
    if (!auth.authorized) {
      return NextResponse.json(
        {
          success: false,
          error:
            auth.reason === 'forbidden'
              ? 'Forbidden: Products permission required'
              : 'Unauthorized',
        },
        { status: auth.reason === 'forbidden' ? 403 : 401 }
      );
    }
    const session = auth.session;

    const body = await request.json();
    const {
      name,
      price,
      comparePrice,
      sku,
      shortDescription,
      description,
      fabric,
      fit,
      care,
      cutDrape,
      hardware,
      fitBadge,
      status = 'ACTIVE',
      isTrending = false,
      isSignature = false,
      images = [],
      variants = [],
    } = body;

    if (!name || !price) {
      return NextResponse.json(
        { success: false, error: 'Name and price are required' },
        { status: 400 }
      );
    }

    if (isSignature) {
      const currentSettings = await getSiteSettings();
      if (currentSettings?.featuredProductId) {
        const existing = await db.product.findUnique({
          where: { id: currentSettings.featuredProductId },
        });
        if (existing) {
          return NextResponse.json(
            {
              success: false,
              error: `A Signature Product already exists ("${existing.name}"). Only 1 product can be set as the Signature Product. You must remove/delete the current Signature Product first.`,
            },
            { status: 400 }
          );
        }
      }
    }

    const baseSlug = generateSlug(name);
    let slug = baseSlug;
    let attempt = 0;
    while (await db.product.findUnique({ where: { slug } })) {
      attempt++;
      slug = `${baseSlug}-${attempt}`;
    }

    const finalSku = sku?.trim() || generateSku(name);

    const product = await db.product.create({
      data: {
        name,
        slug,
        price: Number(price),
        comparePrice: comparePrice ? Number(comparePrice) : null,
        sku: finalSku,
        shortDescription: shortDescription || null,
        description: description || null,
        fabric: fabric || null,
        fit: fit || null,
        care: care || null,
        cutDrape: cutDrape || null,
        hardware: hardware || null,
        fitBadge: fitBadge || 'True to Size',
        status,
        isTrending: Boolean(isTrending),
        images: {
          create: images
            .slice(0, 15)
            .map(
              (
                img: { url: string; alt?: string; colorHex?: string; isPrimary?: boolean },
                idx: number
              ) => ({
                url: img.url,
                alt: img.alt || name,
                position: idx,
                isPrimary: idx === 0,
                colorHex: img.colorHex || null,
              })
            ),
        },
        variants: {
          create: variants.map(
            (v: {
              size: string;
              color: string;
              colorHex?: string;
              stock: number;
              sku?: string;
            }) => ({
              size: v.size,
              color: v.color,
              colorHex: v.colorHex || '#171718',
              stock: Number(v.stock),
              sku: v.sku || `${slug}-${v.size}-${v.color}`.toUpperCase().replace(/\s+/g, '-'),
            })
          ),
        },
      },
      include: {
        images: true,
        variants: true,
      },
    });

    if (isSignature) {
      await updateSiteSettings({ featuredProductId: product.id });
    }

    await invalidateAllProductCaches(slug);
    revalidateStorefront(slug);

    await createAuditLog({
      adminId: session.id,
      action: 'CREATE_PRODUCT',
      entity: 'Product',
      entityId: product.id,
      meta: { name: product.name, slug: product.slug, sku: product.sku },
    });

    return NextResponse.json({ success: true, product }, { status: 201 });
  } catch (error: unknown) {
    console.error('Failed to create product:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create product' },
      { status: 500 }
    );
  }
}
