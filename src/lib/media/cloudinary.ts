import { createHash } from 'node:crypto';
import type { SignedUploadParams } from './types';

function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim() ?? '';
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim() ?? '';
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() ?? '';
  return { cloudName, apiKey, apiSecret };
}

export function isCloudinaryConfigured(): boolean {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  return Boolean(cloudName && apiKey && apiSecret);
}

function sha1Hex(input: string): string {
  return createHash('sha1').update(input).digest('hex');
}

/**
 * Generates a short-lived signed direct-to-Cloudinary upload payload.
 * Never exposes CLOUDINARY_API_SECRET to the browser.
 */
export function createSignedCloudinaryUpload(folder: string): SignedUploadParams {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary environment variables are not configured.');
  }

  const cleanFolder = folder.replace(/[^a-z0-9/_-]/gi, '').replace(/^\/+|\/+$/g, '');
  const timestamp = Math.floor(Date.now() / 1000);

  // Cloudinary signature requires alphabetical sorting of signed parameters
  const toSign = `folder=${cleanFolder}&timestamp=${timestamp}${apiSecret}`;
  const signature = sha1Hex(toSign);

  return {
    provider: 'cloudinary',
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    cloudName,
    apiKey,
    timestamp,
    signature,
    folder: cleanFolder,
  };
}

/**
 * Verifies Cloudinary's upload response signature server-side before
 * persisting metadata in Supabase PostgreSQL.
 */
export function verifyCloudinaryUploadSignature(params: {
  publicId: string;
  version: number | string;
  signature: string;
}): boolean {
  const { apiSecret } = getCloudinaryConfig();
  if (!apiSecret) return false;
  const expected = sha1Hex(
    `public_id=${params.publicId}&version=${params.version}${apiSecret}`
  );
  return expected === params.signature;
}

/**
 * Deletes an asset from Cloudinary via signed Admin/Destroy API.
 */
export async function destroyCloudinaryAsset(publicId: string): Promise<void> {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary environment variables are not configured.');
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = sha1Hex(
    `invalidate=true&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`
  );

  const body = new URLSearchParams({
    public_id: publicId,
    timestamp: String(timestamp),
    api_key: apiKey,
    signature,
    invalidate: 'true',
  });

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    }
  );

  if (!res.ok) {
    throw new Error(`Cloudinary destroy failed (${res.status})`);
  }
}
