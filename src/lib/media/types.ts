export type MediaEntityType =
  | 'doctor_profile'
  | 'program'
  | 'campaign'
  | 'gallery'
  | 'achievement'
  | 'article'
  | 'general';

export interface MediaProgramLink {
  id: string;
  program_id: string;
  media_role: 'cover' | 'gallery';
  sort_order: number;
  program_title_en?: string;
  program_title_hi?: string;
  initiative_slug?: string;
}

export interface AdminProgramOption {
  id: string;
  initiative_slug: string;
  title_en: string;
  title_hi: string;
  program_date: string;
  location_en: string;
  publish_status: 'draft' | 'published';
}

export interface MediaAsset {
  id: string;
  album_id?: string | null;
  provider: string;
  public_id: string;
  secure_url: string;
  format: string;
  resource_type: string;
  width: number;
  height: number;
  bytes: number;
  has_alpha: boolean;
  initiative: string;
  entity_type: MediaEntityType;
  campaign_heading_en: string;
  campaign_heading_hi: string;
  title_en: string;
  title_hi: string;
  alt_en: string;
  alt_hi: string;
  caption_en: string;
  caption_hi: string;
  sort_order: number;
  consent_confirmed: boolean;
  no_patient_phi_confirmed: boolean;
  metadata_stripped: boolean;
  status: 'draft' | 'published';
  archived_at: string | null;
  created_at: string;
  updated_at: string;
  reference_count?: number;
  program_links?: MediaProgramLink[];
}

export interface SignedUploadParams {
  provider: 'cloudinary';
  uploadUrl: string;
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
}
