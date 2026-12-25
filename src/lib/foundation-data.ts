export type FoundationSlug =
  | 'blood-donation'
  | 'animal-welfare'
  | 'green-mission'
  | 'health-camps'
  | 'cleanliness-drives'
  | 'community-welfare'
  | 'mission-navdhara-2040';

export interface FoundationInitiativeMeta {
  slug: FoundationSlug;
  titleEn: string;
  titleHi: string;
  summaryEn: string;
  summaryHi: string;
  bodyEn: string;
  bodyHi: string;
  accent: 'red' | 'gold' | 'green' | 'purple' | 'navy';
}

export const FOUNDATION_INITIATIVES: FoundationInitiativeMeta[] = [
  {
    slug: 'blood-donation',
    titleEn: 'Blood Donation',
    titleHi: 'रक्तदान अभियान',
    summaryEn:
      'Voluntary community blood donation drives supporting timely care in Bilaspur.',
    summaryHi:
      'बिलासपुर में समय पर चिकित्सा सहायता हेतु स्वैच्छिक सामुदायिक रक्तदान अभियान।',
    bodyEn:
      'Organized with verified clinical partners to encourage safe, voluntary blood donation awareness and community participation. Verified camp dates and donor guidelines will be published once confirmed.',
    bodyHi:
      'सुरक्षित और स्वैच्छिक रक्तदान जागरूकता तथा सामुदायिक भागीदारी को बढ़ावा देने के लिए आयोजित पहल। सत्यापित शिविर तिथियां पुष्टि के बाद प्रकाशित की जाएंगी।',
    accent: 'red',
  },
  {
    slug: 'animal-welfare',
    titleEn: 'Animal Welfare & Akshya Patra',
    titleHi: 'पशु कल्याण एवं अक्षय पात्र',
    summaryEn:
      'Cow care, safe shelter, and the Akshya Patra 24×7 food and care initiative.',
    summaryHi:
      'गो-सेवा, सुरक्षित आश्रय और अक्षय पात्र 24×7 भोजन एवं देखभाल पहल।',
    bodyEn:
      'Dedicated to compassionate animal welfare in Bilaspur, anchored by the Akshya Patra 24×7 cow feeding and shelter initiative.',
    bodyHi:
      'बिलासपुर में करुणामय पशु कल्याण के लिए समर्पित, अक्षय पात्र 24×7 गो-सेवा और आश्रय पहल पर आधारित।',
    accent: 'gold',
  },
  {
    slug: 'green-mission',
    titleEn: 'Green Mission',
    titleHi: 'हरित मिशन',
    summaryEn:
      'Native tree plantations and post-plantation sapling care across neighborhoods.',
    summaryHi:
      'मोहल्लों में स्थानीय वृक्षारोपण और रोपण के बाद पौधों की देखभाल।',
    bodyEn:
      'Focused on planting native trees, nurturing saplings through their early seasons, and expanding urban green cover in Bilaspur.',
    bodyHi:
      'बिलासपुर में स्थानीय प्रजातियों के पौधे लगाने, प्रारंभिक वर्षों में उनकी देखभाल करने और हरित आवरण बढ़ाने पर केंद्रित।',
    accent: 'green',
  },
  {
    slug: 'health-camps',
    titleEn: 'Health Camps',
    titleHi: 'स्वास्थ्य शिविर',
    summaryEn:
      'Preventive community health awareness and outreach camps in Bilaspur.',
    summaryHi:
      'बिलासपुर में निवारक सामुदायिक स्वास्थ्य जागरूकता और आउटरीच शिविर।',
    bodyEn:
      'Community outreach camps designed to bring preventive health awareness and basic screening guidance closer to underserved neighborhoods. Informational overview only.',
    bodyHi:
      'जरूरतमंद क्षेत्रों तक निवारक स्वास्थ्य जागरूकता और प्रारंभिक मार्गदर्शन पहुंचाने के लिए आयोजित सामुदायिक शिविर।',
    accent: 'purple',
  },
  {
    slug: 'cleanliness-drives',
    titleEn: 'Cleanliness Drives',
    titleHi: 'स्वच्छता अभियान',
    summaryEn:
      'Neighborhood cleanliness drives and source waste segregation awareness.',
    summaryHi:
      'मोहल्ला स्वच्छता अभियान और स्रोत पर कचरा पृथक्करण जागरूकता।',
    bodyEn:
      'Mobilizing residents and youth volunteers for regular public-space cleanliness drives and practical waste management habits.',
    bodyHi:
      'सार्वजनिक स्थलों की नियमित स्वच्छता और व्यावहारिक कचरा प्रबंधन आदतों के लिए नागरिकों व युवा स्वयंसेवकों का जुड़ाव।',
    accent: 'navy',
  },
  {
    slug: 'community-welfare',
    titleEn: 'Community Welfare Programs',
    titleHi: 'सामुदायिक कल्याण कार्यक्रम',
    summaryEn:
      'Dignified local support programs for families, children, and senior citizens.',
    summaryHi:
      'परिवारों, बच्चों और वरिष्ठ नागरिकों के लिए सम्मानजनक स्थानीय सहायता कार्यक्रम।',
    bodyEn:
      'Collaborative seasonal and educational support initiatives organized with local volunteers in Bilaspur.',
    bodyHi:
      'बिलासपुर में स्थानीय स्वयंसेवकों के सहयोग से आयोजित मौसमी और शैक्षणिक सहायता पहल।',
    accent: 'green',
  },
  {
    slug: 'mission-navdhara-2040',
    titleEn: 'Mission Navdhara 2040',
    titleHi: 'मिशन नवधारा 2040',
    summaryEn:
      'Long-term civic vision for Cleanest, Greenest, and Purest Bilaspur by 2040.',
    summaryHi:
      '2040 तक स्वच्छतम, हरिततम और शुद्धतम बिलासपुर का दीर्घकालिक नागरिक संकल्प।',
    bodyEn:
      'The umbrella long-term vision uniting cleanliness drives, urban greening, and environmental purity across Bilaspur.',
    bodyHi:
      'बिलासपुर में स्वच्छता अभियान, हरियाली और पर्यावरणीय शुद्धता को एक साथ जोड़ने वाला दीर्घकालिक संकल्प।',
    accent: 'green',
  },
];

export function getFoundationInitiative(slug: string): FoundationInitiativeMeta | undefined {
  return FOUNDATION_INITIATIVES.find((item) => item.slug === slug);
}
