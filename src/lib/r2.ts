import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';

const accountId = process.env.R2_ACCOUNT_ID?.trim() || '';
const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim() || '';
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim() || '';
const bucketName = process.env.R2_BUCKET_NAME?.trim() || 'gs-apparel-media';
const publicUrl = (process.env.R2_PUBLIC_URL?.trim() || '').replace(/\/$/, '');

export const isR2Configured = Boolean(
  accountId && accessKeyId && secretAccessKey && publicUrl
);

export const r2Client = isR2Configured
  ? new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    })
  : null;

export interface R2UploadResult {
  success: boolean;
  url: string;
  key: string;
  error?: string;
}

export async function uploadToR2(
  buffer: Buffer,
  key: string,
  contentType: string = 'image/webp'
): Promise<R2UploadResult> {
  if (!r2Client) {
    throw new Error('Cloudflare R2 is not configured. Missing credentials.');
  }

  const cleanKey = key.replace(/^\/+/, '');

  await r2Client.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: cleanKey,
      Body: buffer,
      ContentType: contentType,
      CacheControl: 'public, max-age=31536000, immutable',
    })
  );

  return {
    success: true,
    url: `${publicUrl}/${cleanKey}`,
    key: cleanKey,
  };
}

export async function deleteFromR2(key: string): Promise<boolean> {
  if (!r2Client) return false;
  try {
    const cleanKey = key.replace(/^\/+/, '');
    await r2Client.send(
      new DeleteObjectCommand({
        Bucket: bucketName,
        Key: cleanKey,
      })
    );
    return true;
  } catch (error) {
    console.error('Failed to delete from R2:', error);
    return false;
  }
}
