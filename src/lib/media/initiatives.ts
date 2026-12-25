export const INITIATIVE_TO_PROGRAM_SLUG: Record<string, string> = {
  blood_donation: 'blood-donation',
  animal_welfare: 'animal-welfare',
  akshya_patra: 'animal-welfare',
  green_mission: 'green-mission',
  health_camps: 'health-camps',
  cleanliness_drives: 'cleanliness-drives',
  community_welfare: 'community-welfare',
  mission_2040: 'mission-navdhara-2040',
};

export const PROGRAM_SLUG_TO_INITIATIVE: Record<string, string> = {
  'blood-donation': 'blood_donation',
  'animal-welfare': 'animal_welfare',
  'green-mission': 'green_mission',
  'health-camps': 'health_camps',
  'cleanliness-drives': 'cleanliness_drives',
  'community-welfare': 'community_welfare',
  'mission-navdhara-2040': 'mission_2040',
};

export const MEDIA_INITIATIVE_OPTIONS = [
  { value: 'childcare', labelEn: 'ChildCare', labelHi: 'चाइल्ड केयर' },
  { value: 'blood_donation', labelEn: 'Blood Donation', labelHi: 'रक्तदान अभियान' },
  { value: 'animal_welfare', labelEn: 'Animal Welfare', labelHi: 'पशु कल्याण' },
  { value: 'green_mission', labelEn: 'Green Mission', labelHi: 'हरित मिशन' },
  { value: 'health_camps', labelEn: 'Health Camps', labelHi: 'स्वास्थ्य शिविर' },
  { value: 'cleanliness_drives', labelEn: 'Cleanliness', labelHi: 'स्वच्छता अभियान' },
  { value: 'community_welfare', labelEn: 'Community Welfare', labelHi: 'सामुदायिक कल्याण' },
  { value: 'mission_2040', labelEn: 'Mission Navdhara 2040', labelHi: 'मिशन नवधारा 2040' },
  { value: 'general', labelEn: 'General', labelHi: 'सामान्य' },
] as const;

export function normalizeGalleryInitiative(raw: string): string {
  if (raw === 'akshya_patra') return 'animal_welfare';
  return raw;
}
