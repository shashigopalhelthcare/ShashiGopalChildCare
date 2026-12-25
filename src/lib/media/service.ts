import {
  createSignedCloudinaryUpload,
  destroyCloudinaryAsset,
  isCloudinaryConfigured,
  verifyCloudinaryUploadSignature,
} from './cloudinary';
import type { MediaAsset, SignedUploadParams } from './types';

/**
 * Provider-agnostic media service layer.
 * All Cloudinary-specific calls are isolated behind this module so another
 * storage provider can be swapped in without modifying UI or page code.
 */
export function isMediaProviderConfigured(): boolean {
  return isCloudinaryConfigured();
}

export function generateSignedUpload(folder: string): SignedUploadParams {
  return createSignedCloudinaryUpload(folder);
}

export function verifySignedUploadResponse(params: {
  publicId: string;
  version: number | string;
  signature: string;
}): boolean {
  return verifyCloudinaryUploadSignature(params);
}

export async function deleteRemoteMediaAsset(
  provider: string,
  publicId: string
): Promise<void> {
  if (provider === 'cloudinary' && publicId) {
    await destroyCloudinaryAsset(publicId);
  }
}

export type { MediaAsset, SignedUploadParams };
