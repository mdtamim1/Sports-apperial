import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { verifyAdminAccess } from '@/lib/permissions';
import { isR2Configured, uploadToR2 } from '@/lib/r2';

export const dynamic = 'force-dynamic';

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
  'video/mp4',
  'video/webm',
]);

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAdminAccess();
    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, error: auth.reason === 'forbidden' ? 'Forbidden' : 'Unauthorized' },
        { status: auth.reason === 'forbidden' ? 403 : 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const folder = String(formData.get('folder') || 'uploads').replace(/[^a-zA-Z0-9_-]/g, '');

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { success: false, error: `Unsupported file type: ${file.type}` },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, error: 'File exceeds the 20MB maximum size limit' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const ext = path.extname(file.name) || (file.type.startsWith('video/') ? '.mp4' : '.webp');
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    const objectKey = `${folder}/${filename}`;

    if (isR2Configured) {
      const result = await uploadToR2(buffer, objectKey, file.type);
      return NextResponse.json({
        success: true,
        url: result.url,
        key: result.key,
        storage: 'r2',
      });
    }

    const localDir = path.join(process.cwd(), 'public', 'uploads', folder);
    await mkdir(localDir, { recursive: true });
    await writeFile(path.join(localDir, filename), buffer);

    return NextResponse.json({
      success: true,
      url: `/uploads/${folder}/${filename}`,
      storage: 'local',
    });
  } catch (error) {
    console.error('Upload API error:', error);
    return NextResponse.json(
      { success: false, error: 'File upload failed' },
      { status: 500 }
    );
  }
}
