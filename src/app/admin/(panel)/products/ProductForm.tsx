'use client';

import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Upload,
  Link as LinkIcon,
  X,
  ImageIcon,
  Wand2,
  Palette,
  GripVertical,
  Info,
  ChevronDown,
  Sparkles,
  Check,
  Copy,
  LayoutGrid,
  Table as TableIcon,
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useToast } from '@/components/ui/Toast';
import { BRAND } from '@/lib/constants/site';

export interface VariantInput {
  id?: string;
  size: string;
  color: string;
  colorHex: string;
  stock: number;
  sku?: string | null;
}

interface ImageEntry {
  url: string;
  alt: string;
  colorHex: string | null;
  isPrimary: boolean;
  uploading?: boolean;
}

interface ProductFormProps {
  initialData?: {
    id: string;
    name: string;
    price: number;
    comparePrice?: number | null;
    sku?: string | null;
    shortDescription?: string | null;
    description?: string | null;
    fabric?: string | null;
    fit?: string | null;
    care?: string | null;
    cutDrape?: string | null;
    hardware?: string | null;
    fitBadge?: string | null;
    status: string;
    isTrending: boolean;
    images: { url: string; alt?: string | null; colorHex?: string | null; isPrimary?: boolean }[];
    variants: VariantInput[];
  };
  isEdit?: boolean;
}

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];

const PRESET_COLORS = [
  { name: 'Obsidian Black', hex: '#171718' },
  { name: 'Crimson Core', hex: '#7A1726' },
  { name: 'Cobalt Pulse', hex: '#1D4ED8' },
  { name: 'Field Olive', hex: '#2D4A3E' },
  { name: 'Steel Slate', hex: '#2A2E33' },
  { name: 'Arctic White', hex: '#E8E4DC' },
  { name: 'Midnight Navy', hex: '#1B2A4A' },
  { name: 'Warm Sand', hex: '#C4A882' },
];

export interface ColorwaySize {
  enabled: boolean;
  stock: number;
  sku?: string;
}

export interface ColorwayGroup {
  id: string;
  color: string;
  colorHex: string;
  imageIndex: number | null;
  sizes: Record<string, ColorwaySize>;
  customSizes: string[];
}

function buildInitialColorways(
  initialVariants?: VariantInput[],
  initialImages?: { url: string; colorHex?: string | null }[]
): ColorwayGroup[] {
  if (!initialVariants || initialVariants.length === 0) {
    const defaultSizes: Record<string, ColorwaySize> = {};
    SIZES.forEach((s) => {
      const isDefault = ['M', 'L', 'XL'].includes(s);
      defaultSizes[s] = {
        enabled: isDefault,
        stock: isDefault ? 10 : 0,
      };
    });
    return [
      {
        id: 'cw-default-1',
        color: 'Obsidian Black',
        colorHex: '#171718',
        imageIndex: 0,
        sizes: defaultSizes,
        customSizes: [],
      },
    ];
  }

  const groupsMap = new Map<
    string,
    { color: string; colorHex: string; variants: VariantInput[] }
  >();
  initialVariants.forEach((v) => {
    const key = (v.colorHex || v.color || '#171718').toLowerCase();
    if (!groupsMap.has(key)) {
      groupsMap.set(key, {
        color: v.color || 'Standard',
        colorHex: v.colorHex || '#171718',
        variants: [],
      });
    }
    groupsMap.get(key)!.variants.push(v);
  });

  const result: ColorwayGroup[] = [];
  let indexCounter = 1;
  groupsMap.forEach((g, hexKey) => {
    let imageIdx: number | null = null;
    if (initialImages && initialImages.length > 0) {
      const idx = initialImages.findIndex(
        (img) => img.colorHex && img.colorHex.toLowerCase() === hexKey
      );
      if (idx !== -1) imageIdx = idx;
    }

    const sizesMap: Record<string, ColorwaySize> = {};
    const customSizes: string[] = [];

    SIZES.forEach((s) => {
      sizesMap[s] = { enabled: false, stock: 10 };
    });

    g.variants.forEach((v) => {
      if (SIZES.includes(v.size)) {
        sizesMap[v.size] = {
          enabled: true,
          stock: v.stock,
          sku: v.sku || undefined,
        };
      } else {
        if (!customSizes.includes(v.size)) {
          customSizes.push(v.size);
        }
        sizesMap[v.size] = {
          enabled: true,
          stock: v.stock,
          sku: v.sku || undefined,
        };
      }
    });

    result.push({
      id: `cw-${indexCounter++}`,
      color: g.color,
      colorHex: g.colorHex,
      imageIndex: imageIdx,
      sizes: sizesMap,
      customSizes,
    });
  });

  return result;
}

function compileVariants(colorways: ColorwayGroup[], baseSku?: string): VariantInput[] {
  const result: VariantInput[] = [];
  colorways.forEach((cw) => {
    const allSizes = [...SIZES, ...cw.customSizes];
    allSizes.forEach((size) => {
      const sData = cw.sizes[size];
      if (sData && sData.enabled) {
        result.push({
          size,
          color: cw.color.trim() || 'Standard',
          colorHex: cw.colorHex || '#171718',
          stock: Math.max(0, Number(sData.stock) || 0),
          sku:
            sData.sku ||
            (baseSku
              ? `${baseSku.trim()}-${size}-${cw.color}`.toUpperCase().replace(/\s+/g, '-')
              : undefined),
        });
      }
    });
  });
  return result;
}

function generateSku(name: string): string {
  const words = name.trim().toUpperCase().split(/\s+/);
  const prefix = words
    .slice(0, 3)
    .map((w) => w.slice(0, 3))
    .join('-');
  const suffix = Math.floor(Math.random() * 90 + 10).toString();
  return `${BRAND.orderPrefix}-${prefix}-${suffix}`;
}

function ImageUploadBox({
  image,
  isPrimary,
  onRemove,
  onAltChange,
  onColorHexChange,
  onUpload,
  onUrlChange,
  availableColors,
}: {
  image: ImageEntry;
  isPrimary: boolean;
  onRemove: () => void;
  onAltChange: (v: string) => void;
  onColorHexChange: (hex: string | null) => void;
  onUpload: (file: File) => void;
  onUrlChange: (url: string) => void;
  availableColors: { hex: string; name: string }[];
}) {
  const [urlMode, setUrlMode] = useState(() =>
    Boolean(image.url && image.url.startsWith('http'))
  );
  const [showColorPicker, setShowColorPicker] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div
      className={`group relative rounded-xl border ${isPrimary ? 'border-amber-500/35 bg-[#1b1916]' : 'border-white/[0.08] bg-[#1a1a1d]'} p-3.5 transition-all hover:border-white/[0.15]`}
    >
      {isPrimary && (
        <span className="mb-2.5 inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-400">
          ★ Main Image
        </span>
      )}
      <div className="flex gap-3">
        <div className="relative h-24 w-20 flex-shrink-0 overflow-hidden rounded-lg border border-white/[0.08] bg-zinc-900">
          {image.url ? (
            <Image src={image.url} alt={image.alt || 'preview'} fill className="object-cover" />
          ) : image.uploading ? (
            <div className="flex h-full w-full items-center justify-center">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-600 border-t-white" />
            </div>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1">
              <ImageIcon className="h-5 w-5 text-zinc-600" />
            </div>
          )}
          <div className="absolute left-0.5 top-0.5">
            <GripVertical className="h-3.5 w-3.5 text-white/20" />
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setUrlMode(false)}
              className={`flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold transition-all ${!urlMode ? 'bg-zinc-700 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              <Upload className="h-3 w-3" /> Upload
            </button>
            <button
              type="button"
              onClick={() => setUrlMode(true)}
              className={`flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold transition-all ${urlMode ? 'bg-zinc-700 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              <LinkIcon className="h-3 w-3" /> URL
            </button>
          </div>

          {urlMode ? (
            <input
              type="text"
              value={image.url}
              onChange={(e) => onUrlChange(e.target.value)}
              placeholder="https://... or /images/..."
              className="w-full rounded-lg border border-white/[0.08] bg-zinc-900 px-2.5 py-1.5 text-[11px] text-white placeholder-zinc-500 outline-none focus:border-zinc-500"
            />
          ) : (
            <>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onUpload(f);
                }}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-600 bg-zinc-900 px-2 py-2 text-[10px] font-semibold text-zinc-400 transition-all hover:border-zinc-400 hover:text-white"
              >
                <Upload className="h-3 w-3" />
                {image.url ? 'Replace image' : 'Click to upload'}
              </button>
            </>
          )}

          <div>
            <label className="mb-1 block text-[9px] font-bold uppercase tracking-wider text-zinc-500">
              Image Alt Text / SEO (Optional)
            </label>
            <input
              type="text"
              value={image.alt}
              onChange={(e) => onAltChange(e.target.value)}
              placeholder="e.g. Front studio view on athlete"
              className="w-full rounded-lg border border-white/[0.06] bg-zinc-900 px-2.5 py-1.5 text-[11px] text-zinc-300 placeholder-zinc-600 outline-none focus:border-zinc-500"
            />
          </div>

          {availableColors.length > 0 && (
            <div className="relative">
              <label className="mb-1 block text-[9px] font-bold uppercase tracking-wider text-zinc-500">
                {isPrimary ? 'Main Photo Colorway' : 'Mapped Colorway'}
              </label>
              <button
                type="button"
                onClick={() => setShowColorPicker((p) => !p)}
                className="flex w-full items-center gap-2 rounded-lg border border-white/[0.06] bg-zinc-900 px-2.5 py-1.5 text-[11px] transition-all hover:border-zinc-500"
              >
                {image.colorHex ? (
                  <>
                    <span
                      className="h-3 w-3 flex-shrink-0 rounded-full border border-white/20"
                      style={{ backgroundColor: image.colorHex }}
                    />
                    <span className="flex-1 text-left text-white">
                      {availableColors.find(
                        (c) => c.hex.toLowerCase() === image.colorHex?.toLowerCase()
                      )?.name || image.colorHex}
                    </span>
                  </>
                ) : (
                  <>
                    <Palette className="h-3 w-3 flex-shrink-0 text-zinc-500" />
                    <span className="flex-1 text-left text-zinc-500">
                      {isPrimary
                        ? 'Link main photo to color (optional)'
                        : 'Map to color (optional)'}
                    </span>
                  </>
                )}
                <ChevronDown
                  className={`h-3 w-3 text-zinc-500 transition-transform ${showColorPicker ? 'rotate-180' : ''}`}
                />
              </button>
              {showColorPicker && (
                <div className="absolute left-0 top-full z-50 mt-1 w-full rounded-xl border border-white/[0.12] bg-[#18181b] p-2 shadow-2xl">
                  <button
                    type="button"
                    onClick={() => {
                      onColorHexChange(null);
                      setShowColorPicker(false);
                    }}
                    className="mb-1 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] text-zinc-400 hover:bg-white/[0.06]"
                  >
                    <X className="h-3 w-3" /> No mapping
                  </button>
                  {availableColors.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => {
                        onColorHexChange(c.hex);
                        setShowColorPicker(false);
                      }}
                      className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] transition-colors hover:bg-white/[0.06] ${image.colorHex?.toLowerCase() === c.hex.toLowerCase() ? 'font-bold text-white' : 'text-zinc-400'}`}
                    >
                      <span
                        className="h-3 w-3 shrink-0 rounded-full border border-white/20"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span className="flex-1 text-left">{c.name}</span>
                      {image.colorHex?.toLowerCase() === c.hex.toLowerCase() && (
                        <Check className="h-3 w-3 text-amber-400" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onRemove}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-rose-500/10 hover:text-rose-400"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function ProductForm({ initialData, isEdit }: ProductFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isSignature = searchParams.get('signature') === 'true';
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const [name, setName] = useState(initialData?.name || '');
  const [price, setPrice] = useState(initialData?.price || 2490);
  const [comparePrice, setComparePrice] = useState<number | ''>(initialData?.comparePrice || '');
  const [sku, setSku] = useState(initialData?.sku || '');
  const [shortDesc, setShortDesc] = useState(initialData?.shortDescription || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [fabric, setFabric] = useState(
    initialData?.fabric || '4-Way Stretch Aero-Flex Poly-Spandex Knit (240 GSM)'
  );
  const [fit, setFit] = useState(initialData?.fit || 'Athletic Tailored Performance Fit');
  const [care, setCare] = useState(initialData?.care || 'Cold machine wash. Hang dry.');
  const [cutDrape, setCutDrape] = useState(initialData?.cutDrape || 'Ergonomic Raglan Cut');
  const [hardware, setHardware] = useState(
    initialData?.hardware || 'YKK Auto-Lock Zippers & Breathable Gussets'
  );
  const [fitBadge, setFitBadge] = useState(initialData?.fitBadge || 'True to Size');
  const [specsActiveTab, setSpecsActiveTab] = useState<'details' | 'fabric' | 'fit'>('details');
  const [status, setStatus] = useState<'ACTIVE' | 'DRAFT' | 'ARCHIVED'>(
    (initialData?.status as 'ACTIVE' | 'DRAFT' | 'ARCHIVED') || 'ACTIVE'
  );
  const [isTrending, setIsTrending] = useState(initialData?.isTrending ?? true);

  const [images, setImages] = useState<ImageEntry[]>(() => {
    if (initialData?.images && initialData.images.length > 0) {
      return initialData.images.map((img, idx) => ({
        url: img.url,
        alt: img.alt || '',
        colorHex: img.colorHex || null,
        isPrimary: idx === 0,
      }));
    }
    return [];
  });

  const [colorImageEnabled, setColorImageEnabled] = useState(() => {
    return initialData?.images?.some((img) => img.colorHex) ?? false;
  });

  const [colorways, setColorways] = useState<ColorwayGroup[]>(() =>
    buildInitialColorways(initialData?.variants, initialData?.images)
  );
  const [viewMode, setViewMode] = useState<'matrix' | 'table'>('matrix');
  const [newCustomSizeName, setNewCustomSizeName] = useState<Record<string, string>>({});

  const [variants, setVariants] = useState<VariantInput[]>(() =>
    compileVariants(
      buildInitialColorways(initialData?.variants, initialData?.images),
      initialData?.sku || undefined
    )
  );

  useEffect(() => {
    if (viewMode === 'matrix') {
      setVariants(compileVariants(colorways, sku));
    }
  }, [colorways, sku, viewMode]);

  const availableColors = useMemo(() => {
    return colorways
      .filter((cw) => cw.color.trim() && cw.colorHex)
      .map((cw) => ({ hex: cw.colorHex, name: cw.color }));
  }, [colorways]);

  const uploadImage = useCallback(
    async (file: File, index: number) => {
      setImages((prev) => prev.map((img, i) => (i === index ? { ...img, uploading: true } : img)));
      try {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.error || 'Upload failed');
        setImages((prev) =>
          prev.map((img, i) =>
            i === index
              ? { ...img, url: data.url, uploading: false, alt: img.alt || file.name }
              : img
          )
        );
        showToast('Image uploaded successfully!', 'success');
      } catch (err: unknown) {
        setImages((prev) =>
          prev.map((img, i) => (i === index ? { ...img, uploading: false } : img))
        );
        showToast(err instanceof Error ? err.message : 'Upload failed', 'danger');
      }
    },
    [showToast]
  );

  const addImage = () => {
    if (images.length >= 15) {
      showToast('Maximum 15 images allowed', 'danger');
      return;
    }
    setImages((prev) => [...prev, { url: '', alt: '', colorHex: null, isPrimary: false }]);
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setColorways((prev) =>
      prev.map((cw) => {
        if (cw.imageIndex === index) return { ...cw, imageIndex: null };
        if (cw.imageIndex !== null && cw.imageIndex > index) {
          return { ...cw, imageIndex: cw.imageIndex - 1 };
        }
        return cw;
      })
    );
  };

  const addColorway = () => {
    const usedHexes = new Set(colorways.map((c) => c.colorHex.toLowerCase()));
    const nextPreset = PRESET_COLORS.find((p) => !usedHexes.has(p.hex.toLowerCase())) || {
      name: `Colorway ${colorways.length + 1}`,
      hex: '#2A2E33',
    };

    const defaultSizes: Record<string, ColorwaySize> = {};
    SIZES.forEach((s) => {
      const isDefault = ['M', 'L', 'XL'].includes(s);
      defaultSizes[s] = {
        enabled: isDefault,
        stock: isDefault ? 10 : 0,
      };
    });

    const newCw: ColorwayGroup = {
      id: 'cw-' + Date.now(),
      color: nextPreset.name,
      colorHex: nextPreset.hex,
      imageIndex: null,
      sizes: defaultSizes,
      customSizes: [],
    };

    setColorways((prev) => [...prev, newCw]);
    showToast(`Added ${nextPreset.name} colorway!`, 'info');
  };

  const removeColorway = (id: string) => {
    if (colorways.length <= 1) {
      showToast('At least one colorway is required', 'danger');
      return;
    }
    const cwToRemove = colorways.find((c) => c.id === id);
    setColorways((prev) => prev.filter((c) => c.id !== id));
    if (cwToRemove?.imageIndex !== null) {
      setImages((prev) =>
        prev.map((img, idx) => (idx === cwToRemove?.imageIndex ? { ...img, colorHex: null } : img))
      );
    }
    showToast('Removed colorway', 'info');
  };

  const duplicateColorway = (id: string) => {
    const source = colorways.find((c) => c.id === id);
    if (!source) return;

    const usedHexes = new Set(colorways.map((c) => c.colorHex.toLowerCase()));
    const nextPreset = PRESET_COLORS.find((p) => !usedHexes.has(p.hex.toLowerCase())) || {
      name: `${source.color} (Copy)`,
      hex: '#7A1726',
    };

    const copiedSizes: Record<string, ColorwaySize> = {};
    Object.entries(source.sizes).forEach(([size, data]) => {
      copiedSizes[size] = { ...data };
    });

    const newCw: ColorwayGroup = {
      id: 'cw-' + Date.now(),
      color: nextPreset.name,
      colorHex: nextPreset.hex,
      imageIndex: null,
      sizes: copiedSizes,
      customSizes: [...source.customSizes],
    };

    setColorways((prev) => [...prev, newCw]);
    showToast(`Duplicated ${source.color} as ${nextPreset.name}!`, 'success');
  };

  const updateColorway = (id: string, updates: Partial<ColorwayGroup>) => {
    setColorways((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const next = { ...c, ...updates };
        if (updates.color && !updates.colorHex) {
          const preset = PRESET_COLORS.find(
            (p) => p.name.toLowerCase() === updates.color!.toLowerCase()
          );
          if (preset) {
            next.colorHex = preset.hex;
            if (c.imageIndex !== null) {
              setImages((imgs) =>
                imgs.map((img, idx) =>
                  idx === c.imageIndex ? { ...img, colorHex: preset.hex } : img
                )
              );
            }
          }
        }
        if (updates.colorHex && c.imageIndex !== null) {
          setImages((imgs) =>
            imgs.map((img, idx) =>
              idx === c.imageIndex ? { ...img, colorHex: updates.colorHex! } : img
            )
          );
        }
        return next;
      })
    );
  };

  const toggleSize = (colorwayId: string, size: string) => {
    setColorways((prev) =>
      prev.map((cw) => {
        if (cw.id !== colorwayId) return cw;
        const current = cw.sizes[size] || { enabled: false, stock: 10 };
        return {
          ...cw,
          sizes: {
            ...cw.sizes,
            [size]: {
              ...current,
              enabled: !current.enabled,
              stock: !current.enabled && current.stock === 0 ? 10 : current.stock,
            },
          },
        };
      })
    );
  };

  const updateSizeStock = (colorwayId: string, size: string, stock: number) => {
    setColorways((prev) =>
      prev.map((cw) => {
        if (cw.id !== colorwayId) return cw;
        const current = cw.sizes[size] || { enabled: true, stock: 0 };
        return {
          ...cw,
          sizes: {
            ...cw.sizes,
            [size]: {
              ...current,
              stock: Math.max(0, stock),
            },
          },
        };
      })
    );
  };

  const enableSizesPreset = (colorwayId: string, sizesToEnable: string[]) => {
    setColorways((prev) =>
      prev.map((cw) => {
        if (cw.id !== colorwayId) return cw;
        const nextSizes = { ...cw.sizes };
        sizesToEnable.forEach((s) => {
          nextSizes[s] = {
            enabled: true,
            stock: nextSizes[s]?.stock > 0 ? nextSizes[s].stock : 10,
          };
        });
        return { ...cw, sizes: nextSizes };
      })
    );
  };

  const disableAllSizesForColorway = (colorwayId: string) => {
    setColorways((prev) =>
      prev.map((cw) => {
        if (cw.id !== colorwayId) return cw;
        const nextSizes = { ...cw.sizes };
        Object.keys(nextSizes).forEach((s) => {
          nextSizes[s] = { ...nextSizes[s], enabled: false };
        });
        return { ...cw, sizes: nextSizes };
      })
    );
  };

  const setAllStockForColorway = (colorwayId: string, stock: number) => {
    setColorways((prev) =>
      prev.map((cw) => {
        if (cw.id !== colorwayId) return cw;
        const nextSizes = { ...cw.sizes };
        Object.keys(nextSizes).forEach((s) => {
          if (nextSizes[s]?.enabled) {
            nextSizes[s] = { ...nextSizes[s], stock };
          }
        });
        return { ...cw, sizes: nextSizes };
      })
    );
  };

  const addCustomSize = (colorwayId: string) => {
    const sizeName = (newCustomSizeName[colorwayId] || '').trim().toUpperCase();
    if (!sizeName) return;
    setColorways((prev) =>
      prev.map((cw) => {
        if (cw.id !== colorwayId) return cw;
        if (cw.customSizes.includes(sizeName) || SIZES.includes(sizeName)) {
          showToast('Size already exists', 'danger');
          return cw;
        }
        return {
          ...cw,
          customSizes: [...cw.customSizes, sizeName],
          sizes: {
            ...cw.sizes,
            [sizeName]: { enabled: true, stock: 10 },
          },
        };
      })
    );
    setNewCustomSizeName((prev) => ({ ...prev, [colorwayId]: '' }));
  };

  const linkImageToColorway = (colorwayId: string, targetImageIdx: number | null) => {
    const cw = colorways.find((c) => c.id === colorwayId);
    if (!cw) return;

    if (targetImageIdx === null) {
      setColorways((prev) =>
        prev.map((c) => (c.id === colorwayId ? { ...c, imageIndex: null } : c))
      );
      if (cw.imageIndex !== null) {
        setImages((prev) =>
          prev.map((img, i) => (i === cw.imageIndex ? { ...img, colorHex: null } : img))
        );
      }
      return;
    }

    setColorways((prev) =>
      prev.map((c) => {
        if (c.id === colorwayId) return { ...c, imageIndex: targetImageIdx };
        if (c.imageIndex === targetImageIdx) return { ...c, imageIndex: null };
        return c;
      })
    );

    setImages((prev) =>
      prev.map((img, i) => {
        if (i === targetImageIdx) return { ...img, colorHex: cw.colorHex };
        return img;
      })
    );
    setColorImageEnabled(true);
    showToast(`Linked photo #${targetImageIdx + 1} to ${cw.color}!`, 'success');
  };

  const handleImageColorHexChange = (idx: number, hex: string | null) => {
    setImages((prev) => prev.map((m, i) => (i === idx ? { ...m, colorHex: hex } : m)));
    if (hex) {
      setColorways((prev) =>
        prev.map((cw) =>
          cw.colorHex.toLowerCase() === hex.toLowerCase()
            ? { ...cw, imageIndex: idx }
            : cw.imageIndex === idx
              ? { ...cw, imageIndex: null }
              : cw
        )
      );
      setColorImageEnabled(true);
    } else {
      setColorways((prev) =>
        prev.map((cw) => (cw.imageIndex === idx ? { ...cw, imageIndex: null } : cw))
      );
    }
  };

  const addVariant = () => {
    const lastColor = colorways[colorways.length - 1];
    const newVariant: VariantInput = {
      size: 'L',
      color: lastColor?.color || 'Obsidian Black',
      colorHex: lastColor?.colorHex || '#171718',
      stock: 10,
    };
    setVariants((prev) => [...prev, newVariant]);
  };

  const removeVariant = (index: number) => {
    if (variants.length <= 1) {
      showToast('At least one variant required', 'danger');
      return;
    }
    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  const updateVariant = (index: number, field: keyof VariantInput, value: string | number) => {
    setVariants((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      if (field === 'color') {
        const preset = PRESET_COLORS.find(
          (p) => p.name.toLowerCase() === String(value).toLowerCase()
        );
        if (preset) next[index].colorHex = preset.hex;
      }
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Product name is required', 'danger');
      return;
    }
    if (price <= 0) {
      showToast('Price must be > 0', 'danger');
      return;
    }
    if (images.length === 0) {
      showToast('At least one image is required', 'danger');
      return;
    }
    if (images.some((img) => !img.url)) {
      showToast('All image entries need a URL or upload', 'danger');
      return;
    }

    const compiledVariants = viewMode === 'table' ? variants : compileVariants(colorways, sku);

    if (compiledVariants.length === 0) {
      showToast('Please enable at least one size variant with stock quantity', 'danger');
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        name: name.trim(),
        price: Number(price),
        comparePrice: comparePrice ? Number(comparePrice) : null,
        sku: sku.trim() || undefined,
        shortDescription: shortDesc || null,
        description: description || null,
        fabric: fabric || null,
        fit: fit || null,
        care: care || null,
        cutDrape: cutDrape || null,
        hardware: hardware || null,
        fitBadge: fitBadge || 'True to Size',
        status,
        isTrending,
        isSignature,
        images: images.map((img, idx) => ({
          url: img.url,
          alt: img.alt || name,
          isPrimary: idx === 0,
          colorHex: colorImageEnabled ? img.colorHex : null,
        })),
        variants: compiledVariants.map((v) => ({
          size: v.size,
          color: v.color,
          colorHex: v.colorHex || '#171718',
          stock: Number(v.stock),
          sku: v.sku || undefined,
        })),
      };

      const url = isEdit ? `/api/admin/products/${initialData?.id}` : '/api/admin/products';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to save');

      showToast(
        isSignature
          ? 'Signature Product uploaded and set live on Homepage!'
          : isEdit
            ? 'Product updated!'
            : 'Product published!',
        'success'
      );
      router.push('/admin/products');
      router.refresh();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Error saving product', 'danger');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#0f0f11]/90 backdrop-blur-lg">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <Link
              href="/admin/products"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-zinc-400 transition-colors hover:border-white/20 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-sm font-black uppercase tracking-wider text-white">
                {isEdit ? `Edit: ${initialData?.name}` : 'New Product'}
              </h1>
              <p className="text-[10px] text-zinc-500">
                {isEdit ? 'Update product details' : 'Fill all required fields to publish'}
              </p>
            </div>
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center gap-2 rounded-lg bg-[#e4e4e7] px-5 py-2 text-xs font-black uppercase tracking-wider text-zinc-900 shadow-lg transition-all hover:bg-white hover:shadow-xl disabled:opacity-60"
          >
            {isLoading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-400 border-t-zinc-800" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {isEdit ? 'Update Product' : 'Publish Product'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 p-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {isSignature && (
            <div className="rounded-xl border border-[#D4AF37]/50 bg-gradient-to-r from-[#12041f] via-[#1d0830] to-[#12041f] p-4 text-white shadow-[0_0_25px_rgba(212,175,55,0.25)]">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#D4AF37]/20 text-[#D4AF37] ring-1 ring-[#D4AF37]/40">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#D4AF37] px-2 py-0.5 font-mono text-[9px] font-black uppercase text-black">
                      Homepage Signature Product
                    </span>
                    <span className="text-xs font-bold text-white">Flagship Masterpiece</span>
                  </div>
                  <p className="mt-1 text-xs text-white/80">
                    You are uploading the official {BRAND.shortName} Signature Product for the
                    homepage spotlight.
                  </p>
                </div>
              </div>
            </div>
          )}

          <section className="rounded-xl border border-white/[0.06] bg-[#141416] p-6">
            <h2 className="mb-4 text-[11px] font-black uppercase tracking-wider text-zinc-400">
              Primary Details
            </h2>
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={`e.g. ${BRAND.orderPrefix} Apex Pro Aero-Flex Track Jacket`}
                  className="w-full rounded-xl border border-white/[0.08] bg-[#1a1a1d] px-4 py-3 text-sm font-semibold text-white placeholder-zinc-600 outline-none transition-colors focus:border-zinc-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    Selling Price (BDT) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/[0.08] bg-[#1a1a1d] px-4 py-3 text-sm text-white outline-none focus:border-zinc-500"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    Compare Price (BDT)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={comparePrice}
                    onChange={(e) => setComparePrice(e.target.value ? Number(e.target.value) : '')}
                    placeholder="Strikethrough price"
                    className="w-full rounded-xl border border-white/[0.08] bg-[#1a1a1d] px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none focus:border-zinc-500"
                  />
                </div>
                <div>
                  <label className="mb-1.5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    Base SKU
                    <button
                      type="button"
                      onClick={() => setSku(generateSku(name || 'GEAR'))}
                      title="Auto-generate SKU"
                      className="flex items-center gap-1 rounded-md border border-zinc-700 px-1.5 py-0.5 text-[9px] text-zinc-500 hover:border-zinc-500 hover:text-zinc-300"
                    >
                      <Wand2 className="h-2.5 w-2.5" /> Auto
                    </button>
                  </label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value.toUpperCase())}
                    placeholder={`${BRAND.orderPrefix}-TRK-01 (auto if empty)`}
                    className="w-full rounded-xl border border-white/[0.08] bg-[#1a1a1d] px-4 py-3 font-mono text-sm uppercase text-white placeholder-zinc-600 outline-none focus:border-zinc-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  Short Highlight / Catchphrase
                </label>
                <input
                  type="text"
                  value={shortDesc}
                  onChange={(e) => setShortDesc(e.target.value)}
                  placeholder="e.g. 4-Way stretch performance knit engineered for training and everyday movement."
                  className="w-full rounded-xl border border-white/[0.08] bg-[#1a1a1d] px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none focus:border-zinc-500"
                />
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-white/[0.08] bg-[#141416] p-6 shadow-xl">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-md bg-amber-500/20 text-xs text-amber-400">
                    ✨
                  </span>
                  <h2 className="text-[12px] font-black uppercase tracking-wider text-white">
                    Frontend Product Tabs (DETAILS • FABRIC • FIT)
                  </h2>
                </div>
                <p className="mt-1 text-[10px] text-zinc-500">
                  Manage the exact contents of the 3 tabs shown on your live store product page.
                </p>
              </div>

              <div className="flex overflow-hidden rounded-xl border border-white/[0.1] bg-[#1a1a1d] p-1">
                {[
                  { id: 'details', label: '1. DETAILS Tab' },
                  { id: 'fabric', label: '2. FABRIC Tab' },
                  { id: 'fit', label: '3. FIT Tab' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSpecsActiveTab(t.id as 'details' | 'fabric' | 'fit')}
                    className={`rounded-lg px-3 py-1.5 text-[11px] font-black uppercase tracking-wider transition-all ${
                      specsActiveTab === t.id
                        ? 'bg-[#1d0830] text-white shadow-md'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {specsActiveTab === 'details' && (
              <div className="space-y-4 rounded-xl border border-white/[0.06] bg-[#1a1a1d]/60 p-4">
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                    Tab 1: DETAILS Content
                  </span>
                  <span className="text-[10px] text-zinc-500">
                    Controls editorial description + the 2 highlight cards
                  </span>
                </div>

                <div>
                  <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Editorial Product Description
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Engineered with moisture-wicking micro-interlock, articulated raglan sleeves, and flatlock seams..."
                    className="w-full resize-y rounded-xl border border-white/[0.08] bg-[#141416] px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none focus:border-zinc-500"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/[0.08] bg-[#141416] p-3.5">
                    <div className="mb-2 flex items-center justify-between">
                      <label className="text-[10px] font-black uppercase tracking-wider text-zinc-300">
                        Box 1: Cut & Drape (↗)
                      </label>
                      <span className="text-[9px] text-zinc-500">Left card</span>
                    </div>
                    <input
                      type="text"
                      value={cutDrape}
                      onChange={(e) => setCutDrape(e.target.value)}
                      placeholder="e.g. Ergonomic Raglan Cut"
                      className="w-full rounded-lg border border-white/[0.08] bg-[#1a1a1d] px-3 py-2 text-xs font-semibold text-white placeholder-zinc-600 outline-none focus:border-zinc-500"
                    />
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {[
                        'Ergonomic Raglan Cut',
                        'Articulated Tapered Leg',
                        'Athletic Compression Fit',
                        'Relaxed Drop Shoulder',
                        'Structured Pro Silhouette',
                      ].map((pill) => (
                        <button
                          key={pill}
                          type="button"
                          onClick={() => setCutDrape(pill)}
                          className="rounded-md border border-white/[0.06] bg-white/[0.02] px-2 py-0.5 text-[9px] text-zinc-400 transition-colors hover:border-zinc-500 hover:text-white"
                        >
                          + {pill}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/[0.08] bg-[#141416] p-3.5">
                    <div className="mb-2 flex items-center justify-between">
                      <label className="text-[10px] font-black uppercase tracking-wider text-zinc-300">
                        Box 2: Hardware & Features (⚙)
                      </label>
                      <span className="text-[9px] text-zinc-500">Right card</span>
                    </div>
                    <input
                      type="text"
                      value={hardware}
                      onChange={(e) => setHardware(e.target.value)}
                      placeholder="e.g. YKK Auto-Lock Zippers"
                      className="w-full rounded-lg border border-white/[0.08] bg-[#1a1a1d] px-3 py-2 text-xs font-semibold text-white placeholder-zinc-600 outline-none focus:border-zinc-500"
                    />
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {[
                        'YKK Auto-Lock Zippers',
                        'Concealed Zip Utility Pockets',
                        'Flatlock Chafe-Free Seams',
                        'Reflective Safety Trim',
                        'Adjustable Drawcord Waist',
                      ].map((pill) => (
                        <button
                          key={pill}
                          type="button"
                          onClick={() => setHardware(pill)}
                          className="rounded-md border border-white/[0.06] bg-white/[0.02] px-2 py-0.5 text-[9px] text-zinc-400 transition-colors hover:border-zinc-500 hover:text-white"
                        >
                          + {pill}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {specsActiveTab === 'fabric' && (
              <div className="space-y-4 rounded-xl border border-white/[0.06] bg-[#1a1a1d]/60 p-4">
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                    Tab 2: FABRIC & CARE Content
                  </span>
                  <span className="text-[10px] text-zinc-500">
                    Controls material composition and washing guide
                  </span>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#141416] p-3.5">
                  <label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-zinc-300">
                    Material Composition
                  </label>
                  <input
                    type="text"
                    value={fabric}
                    onChange={(e) => setFabric(e.target.value)}
                    placeholder="e.g. 4-Way Stretch Aero-Flex Poly-Spandex Knit"
                    className="w-full rounded-lg border border-white/[0.08] bg-[#1a1a1d] px-3 py-2 text-xs font-semibold text-white placeholder-zinc-600 outline-none focus:border-zinc-500"
                  />
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {[
                      '4-Way Stretch Aero-Flex Poly-Spandex Knit (240 GSM)',
                      '320 GSM Tech Spacer Fleece Blend',
                      'Micro-Mesh Quick-Dry Polyester Interlock',
                      '280 GSM Breathable Combed Cotton-Elastane',
                    ].map((pill) => (
                      <button
                        key={pill}
                        type="button"
                        onClick={() => setFabric(pill)}
                        className="rounded-md border border-white/[0.06] bg-white/[0.02] px-2 py-0.5 text-[9px] text-zinc-400 transition-colors hover:border-zinc-500 hover:text-white"
                      >
                        + {pill}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#141416] p-3.5">
                  <label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-zinc-300">
                    Garment Care Guide
                  </label>
                  <input
                    type="text"
                    value={care}
                    onChange={(e) => setCare(e.target.value)}
                    placeholder="e.g. Cold gentle wash inside-out. Do not iron graphics."
                    className="w-full rounded-lg border border-white/[0.08] bg-[#1a1a1d] px-3 py-2 text-xs font-semibold text-white placeholder-zinc-600 outline-none focus:border-zinc-500"
                  />
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {[
                      'Cold machine wash inside-out. Hang dry.',
                      'Gentle wash with like colors. Do not bleach.',
                      'Low temperature wash. Avoid fabric softeners.',
                    ].map((pill) => (
                      <button
                        key={pill}
                        type="button"
                        onClick={() => setCare(pill)}
                        className="rounded-md border border-white/[0.06] bg-white/[0.02] px-2 py-0.5 text-[9px] text-zinc-400 transition-colors hover:border-zinc-500 hover:text-white"
                      >
                        + {pill}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {specsActiveTab === 'fit' && (
              <div className="space-y-4 rounded-xl border border-white/[0.06] bg-[#1a1a1d]/60 p-4">
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                    Tab 3: SILHOUETTE & FIT Content
                  </span>
                  <span className="text-[10px] text-zinc-500">
                    Controls the fit tag badge and silhouette narrative
                  </span>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#141416] p-3.5">
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-[10px] font-black uppercase tracking-wider text-zinc-300">
                      Silhouette Fit Badge
                    </label>
                    <span className="rounded-md bg-[#1d0830] px-2 py-0.5 text-[9px] font-bold text-white">
                      Preview: {fitBadge}
                    </span>
                  </div>
                  <input
                    type="text"
                    value={fitBadge}
                    onChange={(e) => setFitBadge(e.target.value)}
                    placeholder="e.g. True to Size"
                    className="w-full rounded-lg border border-white/[0.08] bg-[#1a1a1d] px-3 py-2 text-xs font-semibold text-white placeholder-zinc-600 outline-none focus:border-zinc-500"
                  />
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {[
                      'True to Size',
                      'Athletic Fit',
                      'Compression Fit',
                      'Relaxed Fit',
                      'Tapered Athletic',
                    ].map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setFitBadge(b)}
                        className={`rounded-lg border px-2.5 py-1 text-[10px] font-bold transition-all ${
                          fitBadge === b
                            ? 'border-amber-500/60 bg-amber-500/20 text-amber-300'
                            : 'border-white/[0.08] bg-white/[0.02] text-zinc-400 hover:border-white/20 hover:text-white'
                        }`}
                      >
                        {fitBadge === b ? '✓ ' : ''}
                        {b}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#141416] p-3.5">
                  <label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-zinc-300">
                    Silhouette & Fit Description
                  </label>
                  <textarea
                    rows={3}
                    value={fit}
                    onChange={(e) => setFit(e.target.value)}
                    placeholder="Engineered for full athletic range of motion without excess bulk..."
                    className="w-full resize-y rounded-lg border border-white/[0.08] bg-[#1a1a1d] px-3 py-2 text-xs text-white placeholder-zinc-600 outline-none focus:border-zinc-500"
                  />
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {[
                      'Athletic tailored fit built for full range of motion during training.',
                      'Tapered ankle cut with gusseted crotch mobility panel.',
                      'Compression base-layer fit — size up for relaxed training wear.',
                    ].map((pill) => (
                      <button
                        key={pill}
                        type="button"
                        onClick={() => setFit(pill)}
                        className="rounded-md border border-white/[0.06] bg-white/[0.02] px-2 py-0.5 text-[9px] text-zinc-400 transition-colors hover:border-zinc-500 hover:text-white"
                      >
                        + {pill.slice(0, 45)}...
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-white/[0.06] bg-[#141416] p-6">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-[11px] font-black uppercase tracking-wider text-zinc-400">
                  Media & Imagery
                </h2>
                <p className="mt-0.5 text-[10px] text-zinc-600">
                  1 main image + up to 14 gallery images (max 15 total)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/[0.08] bg-[#1a1a1d] px-3 py-1.5">
                  <div
                    className={`relative h-4 w-7 rounded-full transition-colors ${colorImageEnabled ? 'bg-indigo-500' : 'bg-zinc-700'}`}
                    onClick={() => setColorImageEnabled((p) => !p)}
                  >
                    <div
                      className={`absolute top-0.5 h-3 w-3 rounded-full bg-white shadow transition-transform ${colorImageEnabled ? 'translate-x-3' : 'translate-x-0.5'}`}
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-zinc-400">
                    Color → Image Mapping
                  </span>
                  <div title="Link gallery photos to specific colorways">
                    <Info className="h-3 w-3 text-zinc-600" />
                  </div>
                </label>

                <button
                  type="button"
                  onClick={addImage}
                  disabled={images.length >= 15}
                  className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[11px] font-semibold text-zinc-300 transition-all hover:border-white/20 hover:text-white disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Image ({images.length}/15)
                </button>
              </div>
            </div>

            {images.length === 0 ? (
              <button
                type="button"
                onClick={addImage}
                className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-white/[0.08] bg-white/[0.01] py-10 text-zinc-600 transition-all hover:border-zinc-600 hover:text-zinc-400"
              >
                <ImageIcon className="h-8 w-8" />
                <span className="text-xs font-semibold">Click to add your first image</span>
              </button>
            ) : (
              <div className="space-y-3">
                {images.map((img, idx) => (
                  <ImageUploadBox
                    key={idx}
                    image={img}
                    isPrimary={idx === 0}
                    availableColors={colorways.length > 0 ? availableColors : []}
                    onRemove={() => removeImage(idx)}
                    onAltChange={(v) =>
                      setImages((prev) => prev.map((m, i) => (i === idx ? { ...m, alt: v } : m)))
                    }
                    onColorHexChange={(v) => handleImageColorHexChange(idx, v)}
                    onUpload={(file) => uploadImage(file, idx)}
                    onUrlChange={(v) =>
                      setImages((prev) => prev.map((m, i) => (i === idx ? { ...m, url: v } : m)))
                    }
                  />
                ))}
              </div>
            )}

            {colorImageEnabled && colorways.length === 0 && (
              <p className="mt-3 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-[11px] text-amber-400">
                Add colorways below to enable color → image mapping.
              </p>
            )}
          </section>

          <section className="rounded-xl border border-white/[0.08] bg-[#141416] p-6 shadow-xl">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-md bg-amber-500/20 text-xs text-amber-400">
                    <Palette className="h-3 w-3" />
                  </span>
                  <h2 className="text-[12px] font-black uppercase tracking-wider text-white">
                    Colorway & Size Matrix
                  </h2>
                </div>
                <p className="mt-1 text-[10px] text-zinc-500">
                  Configure available sizes and inventory for each colorway.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex overflow-hidden rounded-xl border border-white/[0.1] bg-[#1a1a1d] p-1">
                  <button
                    type="button"
                    onClick={() => setViewMode('matrix')}
                    className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10px] font-black uppercase tracking-wider transition-all ${
                      viewMode === 'matrix'
                        ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <LayoutGrid className="h-3 w-3" /> Color Matrix
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('table')}
                    className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10px] font-black uppercase tracking-wider transition-all ${
                      viewMode === 'table'
                        ? 'bg-zinc-700 text-white shadow-sm'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <TableIcon className="h-3 w-3" /> Table View
                  </button>
                </div>

                <button
                  type="button"
                  onClick={addColorway}
                  className="flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-[11px] font-bold text-amber-300 transition-all hover:bg-amber-500/20"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Colorway
                </button>
              </div>
            </div>

            {viewMode === 'matrix' ? (
              <div className="space-y-6">
                {colorways.map((cw, cwIdx) => {
                  const allSizesForCw = [...SIZES, ...cw.customSizes];
                  const activeSizes = allSizesForCw.filter((s) => cw.sizes[s]?.enabled);
                  const totalUnits = activeSizes.reduce(
                    (sum, s) => sum + (Number(cw.sizes[s]?.stock) || 0),
                    0
                  );
                  const linkedImg =
                    cw.imageIndex !== null && images[cw.imageIndex]
                      ? images[cw.imageIndex]
                      : images.find(
                          (img) =>
                            img.colorHex && img.colorHex.toLowerCase() === cw.colorHex.toLowerCase()
                        );

                  return (
                    <div
                      key={cw.id}
                      className="relative rounded-2xl border border-white/[0.08] bg-[#17171a] p-5 shadow-lg transition-all"
                    >
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
                        <div className="flex flex-wrap items-center gap-3">
                          <div className="relative">
                            <label className="relative block cursor-pointer">
                              <span
                                className="block h-9 w-9 rounded-xl border border-white/20 shadow-inner transition-transform hover:scale-105"
                                style={{ backgroundColor: cw.colorHex || '#171718' }}
                              />
                              <input
                                type="color"
                                value={cw.colorHex || '#171718'}
                                onChange={(e) =>
                                  updateColorway(cw.id, { colorHex: e.target.value })
                                }
                                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                                title="Pick hex color"
                              />
                            </label>
                          </div>

                          <div>
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                list={`preset-colors-${cw.id}`}
                                value={cw.color}
                                onChange={(e) => updateColorway(cw.id, { color: e.target.value })}
                                placeholder="Color Name"
                                className="rounded-lg border border-white/[0.1] bg-[#111113] px-3 py-1.5 text-xs font-bold text-white placeholder-zinc-600 outline-none focus:border-amber-500"
                              />
                              <datalist id={`preset-colors-${cw.id}`}>
                                {PRESET_COLORS.map((c) => (
                                  <option key={c.hex} value={c.name} />
                                ))}
                              </datalist>

                              <input
                                type="text"
                                value={cw.colorHex}
                                onChange={(e) =>
                                  updateColorway(cw.id, { colorHex: e.target.value })
                                }
                                placeholder="#171718"
                                maxLength={7}
                                className="w-20 rounded-lg border border-white/[0.1] bg-[#111113] px-2 py-1.5 font-mono text-[11px] uppercase text-zinc-300 placeholder-zinc-600 outline-none focus:border-amber-500"
                              />
                            </div>
                            <span className="mt-0.5 block text-[9px] text-zinc-500">
                              Colorway #{cwIdx + 1}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[10px] font-bold text-zinc-300">
                            {activeSizes.length} sizes active • {totalUnits} pcs total
                          </span>

                          <button
                            type="button"
                            onClick={() => duplicateColorway(cw.id)}
                            className="flex h-8 items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.02] px-2.5 text-[10px] font-semibold text-zinc-400 transition-colors hover:border-white/20 hover:text-white"
                          >
                            <Copy className="h-3 w-3" /> Duplicate
                          </button>

                          <button
                            type="button"
                            onClick={() => removeColorway(cw.id)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/20 bg-rose-500/5 text-zinc-500 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="mb-5 rounded-xl border border-white/[0.06] bg-[#121214] p-3.5">
                        <div className="mb-2.5 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <ImageIcon className="h-3.5 w-3.5 text-amber-400" />
                            <span className="text-[10px] font-black uppercase tracking-wider text-zinc-200">
                              Linked Product Photo for {cw.color || 'this color'}
                            </span>
                          </div>

                          {linkedImg && (
                            <button
                              type="button"
                              onClick={() => linkImageToColorway(cw.id, null)}
                              className="text-[9px] text-zinc-500 hover:text-rose-400 hover:underline"
                            >
                              Unlink photo
                            </button>
                          )}
                        </div>

                        {images.length === 0 ? (
                          <div className="rounded-lg border border-dashed border-white/[0.08] p-3 text-center text-[10px] text-zinc-500">
                            Upload photos in the Media section above to link photos to this
                            colorway.
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            {images.map((img, imgIdx) => {
                              const isLinkedToThis =
                                cw.imageIndex === imgIdx ||
                                (img.colorHex &&
                                  img.colorHex.toLowerCase() === cw.colorHex.toLowerCase());
                              const isLinkedToOther =
                                !isLinkedToThis &&
                                img.colorHex &&
                                img.colorHex.toLowerCase() !== cw.colorHex.toLowerCase();
                              const otherName = isLinkedToOther
                                ? colorways.find(
                                    (c) => c.colorHex.toLowerCase() === img.colorHex?.toLowerCase()
                                  )?.color || img.colorHex
                                : null;

                              return (
                                <button
                                  key={imgIdx}
                                  type="button"
                                  onClick={() =>
                                    linkImageToColorway(cw.id, isLinkedToThis ? null : imgIdx)
                                  }
                                  className={`group flex items-center gap-2 rounded-xl border p-1.5 transition-all ${
                                    isLinkedToThis
                                      ? 'border-amber-500 bg-amber-500/10 text-white ring-1 ring-amber-500/50'
                                      : 'border-white/[0.08] bg-[#1a1a1d] text-zinc-400 hover:border-white/20 hover:text-white'
                                  }`}
                                >
                                  <div className="relative h-11 w-9 shrink-0 overflow-hidden rounded-lg bg-zinc-800">
                                    {img.url ? (
                                      <Image
                                        src={img.url}
                                        alt={img.alt || `img-${imgIdx}`}
                                        fill
                                        className="object-cover"
                                      />
                                    ) : (
                                      <ImageIcon className="m-auto h-4 w-4 text-zinc-600" />
                                    )}
                                  </div>
                                  <div className="pr-1.5 text-left">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-[10px] font-bold text-white">
                                        {imgIdx === 0 ? 'Main Photo' : `Photo #${imgIdx + 1}`}
                                      </span>
                                      {isLinkedToThis && (
                                        <span className="py-0.2 rounded bg-amber-500 px-1 text-[8px] font-black text-black">
                                          ✓ ACTIVE
                                        </span>
                                      )}
                                    </div>
                                    <span className="block text-[8px] text-zinc-500">
                                      {isLinkedToThis
                                        ? `Assigned to ${cw.color}`
                                        : isLinkedToOther
                                          ? `Linked to ${otherName}`
                                          : 'Click to assign'}
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-black uppercase tracking-wider text-zinc-300">
                              Available Sizes & Stock Quantity
                            </span>
                            <p className="text-[9px] text-zinc-500">
                              Toggle sizes ON to make them available for {cw.color}.
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => enableSizesPreset(cw.id, ['S', 'M', 'L', 'XL'])}
                              className="rounded-md border border-white/[0.08] bg-white/[0.02] px-2 py-0.5 text-[9px] font-bold text-zinc-400 hover:border-zinc-500 hover:text-white"
                            >
                              S — XL
                            </button>
                            <button
                              type="button"
                              onClick={() => enableSizesPreset(cw.id, SIZES)}
                              className="rounded-md border border-white/[0.08] bg-white/[0.02] px-2 py-0.5 text-[9px] font-bold text-zinc-400 hover:border-zinc-500 hover:text-white"
                            >
                              All Sizes
                            </button>
                            <button
                              type="button"
                              onClick={() => setAllStockForColorway(cw.id, 10)}
                              className="rounded-md border border-white/[0.08] bg-white/[0.02] px-2 py-0.5 text-[9px] font-bold text-zinc-400 hover:border-zinc-500 hover:text-white"
                            >
                              Set 10 pcs
                            </button>
                            <button
                              type="button"
                              onClick={() => setAllStockForColorway(cw.id, 25)}
                              className="rounded-md border border-white/[0.08] bg-white/[0.02] px-2 py-0.5 text-[9px] font-bold text-zinc-400 hover:border-zinc-500 hover:text-white"
                            >
                              Set 25 pcs
                            </button>
                            <button
                              type="button"
                              onClick={() => disableAllSizesForColorway(cw.id)}
                              className="rounded-md border border-white/[0.08] bg-white/[0.02] px-2 py-0.5 text-[9px] font-bold text-zinc-500 hover:border-rose-500/50 hover:text-rose-400"
                            >
                              Clear All
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7">
                          {allSizesForCw.map((size) => {
                            const sData = cw.sizes[size] || { enabled: false, stock: 10 };
                            return (
                              <div
                                key={size}
                                className={`flex flex-col justify-between rounded-xl border p-2.5 transition-all ${
                                  sData.enabled
                                    ? 'border-amber-500/50 bg-amber-500/[0.05] shadow-sm'
                                    : 'border-white/[0.06] bg-[#121214] opacity-50 hover:opacity-80'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => toggleSize(cw.id, size)}
                                  className="flex items-center justify-between gap-1 pb-2"
                                >
                                  <span
                                    className={`text-sm font-black tracking-wider ${
                                      sData.enabled ? 'text-amber-400' : 'text-zinc-500'
                                    }`}
                                  >
                                    {size}
                                  </span>
                                  <span
                                    className={`rounded-md px-1.5 py-0.5 text-[8px] font-black uppercase ${
                                      sData.enabled
                                        ? 'bg-amber-500/20 text-amber-300'
                                        : 'bg-zinc-800 text-zinc-500'
                                    }`}
                                  >
                                    {sData.enabled ? '✓ ON' : 'OFF'}
                                  </span>
                                </button>

                                {sData.enabled ? (
                                  <div className="border-t border-white/[0.06] pt-1.5">
                                    <label className="mb-0.5 block text-[8px] font-bold uppercase tracking-wider text-zinc-500">
                                      Stock (Pcs)
                                    </label>
                                    <input
                                      type="number"
                                      min={0}
                                      value={sData.stock}
                                      onChange={(e) =>
                                        updateSizeStock(
                                          cw.id,
                                          size,
                                          Math.max(0, Number(e.target.value))
                                        )
                                      }
                                      className={`w-full rounded-lg border bg-[#111113] px-2 py-1 text-center font-mono text-xs font-bold outline-none transition-colors ${
                                        sData.stock === 0
                                          ? 'border-rose-500/50 text-rose-400 focus:border-rose-500'
                                          : 'border-white/[0.1] text-white focus:border-amber-500'
                                      }`}
                                      placeholder="Qty"
                                    />
                                    <span className="mt-0.5 block text-center text-[7px] text-zinc-500">
                                      {sData.stock === 0
                                        ? 'Out of stock'
                                        : `${sData.stock} in stock`}
                                    </span>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => toggleSize(cw.id, size)}
                                    className="mt-1 w-full rounded-lg border border-dashed border-white/[0.08] py-1 text-center text-[8px] font-semibold text-zinc-500 transition-colors hover:border-zinc-500 hover:text-zinc-300"
                                  >
                                    + Enable
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="text"
                            value={newCustomSizeName[cw.id] || ''}
                            onChange={(e) =>
                              setNewCustomSizeName((prev) => ({
                                ...prev,
                                [cw.id]: e.target.value,
                              }))
                            }
                            placeholder="Add custom size (e.g. 32, 34, One Size)..."
                            className="w-56 rounded-lg border border-white/[0.08] bg-[#111113] px-2.5 py-1 text-[11px] text-white placeholder-zinc-600 outline-none focus:border-amber-500"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                addCustomSize(cw.id);
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => addCustomSize(cw.id)}
                            className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[10px] font-bold text-zinc-300 hover:border-white/20 hover:text-white"
                          >
                            + Add Size
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                <button
                  type="button"
                  onClick={addColorway}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-white/[0.1] bg-white/[0.01] py-5 text-xs font-bold text-zinc-400 transition-all hover:border-amber-500/50 hover:bg-amber-500/[0.02] hover:text-amber-300"
                >
                  <Plus className="h-4 w-4" /> Add Another Colorway (Image & Sizes)
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={addVariant}
                    className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[11px] font-semibold text-zinc-300 transition-all hover:border-white/20 hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Row
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-wider text-zinc-500">
                        <th className="pb-2.5 pr-3 text-left font-bold">Size</th>
                        <th className="pb-2.5 pr-3 text-left font-bold">Color Name</th>
                        <th className="pb-2.5 pr-3 text-left font-bold">Color</th>
                        <th className="pb-2.5 pr-3 text-left font-bold">Stock</th>
                        <th className="pb-2.5 pr-3 text-left font-bold">SKU</th>
                        <th className="pb-2.5 text-right font-bold">Del</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.04]">
                      {variants.map((v, idx) => (
                        <tr key={idx}>
                          <td className="py-2.5 pr-3">
                            <select
                              value={v.size}
                              onChange={(e) => updateVariant(idx, 'size', e.target.value)}
                              className="rounded-lg border border-white/[0.08] bg-[#1a1a1d] px-2.5 py-1.5 text-xs text-white outline-none focus:border-zinc-500"
                            >
                              {SIZES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2.5 pr-3">
                            <input
                              type="text"
                              value={v.color}
                              onChange={(e) => updateVariant(idx, 'color', e.target.value)}
                              placeholder="e.g. Obsidian Black"
                              className="w-36 rounded-lg border border-white/[0.08] bg-[#1a1a1d] px-2.5 py-1.5 text-xs text-white placeholder-zinc-600 outline-none focus:border-zinc-500"
                            />
                          </td>
                          <td className="py-2.5 pr-3">
                            <div className="flex items-center gap-2">
                              <label className="relative cursor-pointer">
                                <span
                                  className="block h-7 w-7 rounded-lg border border-white/20 shadow-inner"
                                  style={{ backgroundColor: v.colorHex || '#888' }}
                                />
                                <input
                                  type="color"
                                  value={v.colorHex || '#171718'}
                                  onChange={(e) => updateVariant(idx, 'colorHex', e.target.value)}
                                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                                />
                              </label>
                              <input
                                type="text"
                                value={v.colorHex || ''}
                                onChange={(e) => updateVariant(idx, 'colorHex', e.target.value)}
                                placeholder="#171718"
                                maxLength={7}
                                className="w-20 rounded-lg border border-white/[0.08] bg-[#1a1a1d] px-2 py-1.5 font-mono text-[11px] uppercase text-white placeholder-zinc-600 outline-none focus:border-zinc-500"
                              />
                            </div>
                          </td>
                          <td className="py-2.5 pr-3">
                            <input
                              type="number"
                              min={0}
                              value={v.stock}
                              onChange={(e) => updateVariant(idx, 'stock', Number(e.target.value))}
                              className="w-20 rounded-lg border border-white/[0.08] bg-[#1a1a1d] px-2.5 py-1.5 text-xs text-white outline-none focus:border-zinc-500"
                            />
                          </td>
                          <td className="py-2.5 pr-3">
                            <input
                              type="text"
                              value={v.sku || ''}
                              onChange={(e) => updateVariant(idx, 'sku', e.target.value)}
                              placeholder="Auto SKU"
                              className="w-32 rounded-lg border border-white/[0.08] bg-[#1a1a1d] px-2.5 py-1.5 font-mono text-[11px] text-zinc-300 placeholder-zinc-600 outline-none focus:border-zinc-500"
                            />
                          </td>
                          <td className="py-2.5 text-right">
                            <button
                              type="button"
                              onClick={() => removeVariant(idx)}
                              className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-600 transition-colors hover:bg-rose-500/10 hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        </div>

        <div className="space-y-5 lg:col-span-4">
          <section className="rounded-xl border border-white/[0.06] bg-[#141416] p-5">
            <h2 className="mb-4 text-[11px] font-black uppercase tracking-wider text-zinc-400">
              Publishing
            </h2>
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'ACTIVE' | 'DRAFT' | 'ARCHIVED')}
                  className="w-full rounded-xl border border-white/[0.08] bg-[#1a1a1d] px-3 py-2.5 text-sm text-white outline-none focus:border-zinc-500"
                >
                  <option value="ACTIVE">Active (Live on Storefront)</option>
                  <option value="DRAFT">Draft (Hidden from public)</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/[0.08] bg-[#1a1a1d] p-3.5">
                <input
                  type="checkbox"
                  checked={isTrending}
                  onChange={(e) => setIsTrending(e.target.checked)}
                  className="h-4 w-4 accent-amber-400"
                />
                <div>
                  <span className="block text-xs font-bold text-white">Feature in Trending</span>
                  <span className="block text-[10px] text-zinc-500">
                    Show inside the Best of {BRAND.shortName} collection
                  </span>
                </div>
              </label>
            </div>
          </section>

          {images.length > 0 && (
            <section className="rounded-xl border border-white/[0.06] bg-[#141416] p-5">
              <h2 className="mb-3 text-[11px] font-black uppercase tracking-wider text-zinc-400">
                Primary Preview
              </h2>
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-white/[0.08] bg-zinc-900">
                {images[0]?.url ? (
                  <Image
                    src={images[0].url}
                    alt={images[0].alt || name || 'Preview'}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <ImageIcon className="h-10 w-10 text-zinc-600" />
                  </div>
                )}
                <div className="absolute bottom-2 left-2 rounded-md border border-amber-500/30 bg-amber-500/20 px-2 py-0.5 text-[9px] font-black text-amber-400">
                  MAIN
                </div>
              </div>
              {images.length > 1 && (
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                  {images.slice(1).map((img, i) => (
                    <div
                      key={i}
                      className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg border border-white/[0.08] bg-zinc-800"
                    >
                      {img.url && (
                        <Image
                          src={img.url}
                          alt={img.alt || `gallery ${i + 2}`}
                          fill
                          className="object-cover"
                        />
                      )}
                      {img.colorHex && colorImageEnabled && (
                        <div
                          className="absolute bottom-0.5 right-0.5 h-2.5 w-2.5 rounded-full border border-white/30"
                          style={{ backgroundColor: img.colorHex }}
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
              <p className="mt-2 text-center text-[10px] text-zinc-600">
                {images.length} image{images.length !== 1 ? 's' : ''} total
              </p>
            </section>
          )}

          {colorways.length > 0 && (
            <section className="rounded-xl border border-white/[0.06] bg-[#141416] p-5">
              <h2 className="mb-3 text-[11px] font-black uppercase tracking-wider text-zinc-400">
                Configured Colorways ({colorways.length})
              </h2>
              <div className="space-y-2">
                {colorways.map((cw) => {
                  const activeSizes = Object.entries(cw.sizes)
                    .filter(([_, d]) => d.enabled)
                    .map(([s]) => s);
                  const totalStock = Object.entries(cw.sizes)
                    .filter(([_, d]) => d.enabled)
                    .reduce((sum, [_, d]) => sum + (Number(d.stock) || 0), 0);
                  const hasPhoto = cw.imageIndex !== null && images[cw.imageIndex]?.url;

                  return (
                    <div
                      key={cw.id}
                      className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] p-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-4 w-4 shrink-0 rounded-full border border-white/20 shadow-sm"
                          style={{ backgroundColor: cw.colorHex }}
                        />
                        <div>
                          <span className="text-xs font-bold text-zinc-200">{cw.color}</span>
                          <span className="block text-[9px] text-zinc-500">
                            {activeSizes.length > 0
                              ? `Sizes: ${activeSizes.join(', ')} (${totalStock} pcs)`
                              : 'No sizes active'}
                          </span>
                        </div>
                      </div>
                      {hasPhoto ? (
                        <span className="rounded border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 text-[8px] font-bold text-emerald-400">
                          Photo Linked
                        </span>
                      ) : (
                        <span className="text-[8px] text-zinc-500">No Photo</span>
                      )}
                    </div>
                  );
                })}
              </div>
              {colorImageEnabled && (
                <p className="mt-3 flex items-center gap-1 text-[10px] text-emerald-400">
                  <Check className="h-3 w-3" /> Color → Image slide synchronization active
                </p>
              )}
            </section>
          )}
        </div>
      </div>
    </form>
  );
}
