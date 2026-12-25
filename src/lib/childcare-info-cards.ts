export type InfoCardIconKey =
  | 'stethoscope'
  | 'baby'
  | 'award'
  | 'bookOpen'
  | 'globe'
  | 'fileText'
  | 'graduationCap'
  | 'users'
  | 'heartHandshake'
  | 'coins'
  | 'clock'
  | 'mapPin';

export interface InfoCardItem {
  id: string;
  icon: InfoCardIconKey;
  title: string;
  description: string;
  detail: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export const CHILDCARE_INFO_CARDS: Record<
  string,
  { en: InfoCardItem[]; hi: InfoCardItem[] }
> = {
  'about-doctor': {
    en: [
      {
        id: 'about-clinical',
        icon: 'stethoscope',
        title: 'Paediatrics & Neonatology',
        description:
          'Compassionate, evidence-based newborn and child healthcare led by Dr. Roshan Shukla.',
        detail: 'Shashi Gopal Health Care, Bilaspur',
      },
      {
        id: 'about-journey',
        icon: 'heartHandshake',
        title: 'A Journey of Compassion',
        description:
          'Shaped by personal family experience to stand beside families during their most difficult moments.',
        detail: 'Empathy, resilience & trust',
      },
      {
        id: 'about-visit',
        icon: 'mapPin',
        title: 'Contact & Directions',
        description:
          'Reach Shashi Gopal Health Care or view our Bilaspur location.',
        detail: '+91 88397 74707',
        ctaLabel: 'Contact Us',
        ctaHref: '/contact',
      },
    ],
    hi: [
      {
        id: 'about-clinical',
        icon: 'stethoscope',
        title: 'बाल एवं नवजात चिकित्सा',
        description:
          'डॉ. रोशन शुक्ला के नेतृत्व में करुणामय और प्रमाण-आधारित नवजात एवं बाल स्वास्थ्य सेवा।',
        detail: 'शशि गोपाल हेल्थ केयर, बिलासपुर',
      },
      {
        id: 'about-journey',
        icon: 'heartHandshake',
        title: 'करुणा की यात्रा',
        description:
          'व्यक्तिगत पारिवारिक अनुभव से प्रेरित—हर कठिन समय में परिवारों के साथ खड़े रहने का संकल्प।',
        detail: 'सहानुभूति, धैर्य और विश्वास',
      },
      {
        id: 'about-visit',
        icon: 'mapPin',
        title: 'संपर्क एवं दिशा-निर्देश',
        description:
          'शशि गोपाल हेल्थ केयर से संपर्क करें या बिलासपुर स्थान देखें।',
        detail: '+91 88397 74707',
        ctaLabel: 'संपर्क करें',
        ctaHref: '/contact',
      },
    ],
  },
  research: {
    en: [
      {
        id: 'neonatal-bedside',
        icon: 'baby',
        title: 'Neonatal Bedside Ultrasound',
        description:
          'Specialised NEOPOCUS training supporting rapid, accurate bedside clinical assessment in newborn care.',
        detail: 'Specialised clinical training',
      },
      {
        id: 'neonatal-echo',
        icon: 'stethoscope',
        title: 'Neonatal Echocardiography',
        description:
          'Focused neonatal cardiac ultrasound assessment training alongside cranial and brain ultrasonography.',
        detail: 'Echocardiography & cranial USG',
      },
      {
        id: 'neonatal-lung',
        icon: 'globe',
        title: 'Neonatal Lung Ultrasonography',
        description:
          'Point-of-care neonatal lung ultrasound expertise guiding timely clinical decisions.',
        detail: 'Evidence-based newborn care',
      },
    ],
    hi: [
      {
        id: 'neonatal-bedside',
        icon: 'baby',
        title: 'नियोनेटल बेडसाइड अल्ट्रासाउंड',
        description:
          'नवजात देखभाल में त्वरित और सटीक नैदानिक मूल्यांकन हेतु विशेष NEOPOCUS प्रशिक्षण।',
        detail: 'विशेष नैदानिक प्रशिक्षण',
      },
      {
        id: 'neonatal-echo',
        icon: 'stethoscope',
        title: 'नियोनेटल इकोकार्डियोग्राफी',
        description:
          'नियोनेटल इकोकार्डियोग्राफी तथा क्रेनियल एवं ब्रेन अल्ट्रासोनोग्राफी में विशेष प्रशिक्षण।',
        detail: 'हृदय एवं मस्तिष्क अल्ट्रासाउंड',
      },
      {
        id: 'neonatal-lung',
        icon: 'globe',
        title: 'नियोनेटल लंग अल्ट्रासोनोग्राफी',
        description:
          'नवजात शिशु के फेफड़ों के पॉइंट-ऑफ-केयर अल्ट्रासाउंड मूल्यांकन में विशेषज्ञता।',
        detail: 'प्रमाण-आधारित नवजात देखभाल',
      },
    ],
  },
  'medical-education': {
    en: [
      {
        id: 'edu-mbbs',
        icon: 'graduationCap',
        title: 'MBBS Medical Students',
        description:
          'Guiding undergraduate medical students in clinical reasoning and foundational paediatrics.',
        detail: 'Clinical reasoning & bedside skills',
      },
      {
        id: 'edu-residents',
        icon: 'users',
        title: 'MD & DNB Paediatrics Residents',
        description:
          'Active bedside mentorship and evidence-based case discussions for postgraduate residents.',
        detail: 'MD & DNB Paediatrics',
      },
      {
        id: 'edu-fellows',
        icon: 'award',
        title: 'Neonatology Fellowship Residents',
        description:
          'Focused academic supervision and practical skill development for neonatology fellows.',
        detail: 'Neonatal clinical mentorship',
      },
    ],
    hi: [
      {
        id: 'edu-mbbs',
        icon: 'graduationCap',
        title: 'MBBS चिकित्सा छात्र',
        description:
          'स्नातक चिकित्सा छात्रों को नैदानिक तर्क और बाल चिकित्सा के मूल सिद्धांतों का मार्गदर्शन।',
        detail: 'नैदानिक तर्क एवं बेडसाइड कौशल',
      },
      {
        id: 'edu-residents',
        icon: 'users',
        title: 'MD एवं DNB बाल रोग रेजिडेंट्स',
        description:
          'स्नातकोत्तर बाल रोग रेजिडेंट्स के लिए सक्रिय बेडसाइड मार्गदर्शन और प्रमाण-आधारित शिक्षण।',
        detail: 'MD एवं DNB बाल रोग',
      },
      {
        id: 'edu-fellows',
        icon: 'award',
        title: 'नियोनेटोलॉजी फ़ेलोशिप रेजिडेंट्स',
        description:
          'नियोनेटोलॉजी फेलोज़ के लिए केंद्रित शैक्षणिक पर्यवेक्षण और व्यावहारिक कौशल प्रशिक्षण।',
        detail: 'नवजात चिकित्सा मार्गदर्शन',
      },
    ],
  },
  'one-rupee-checkup': {
    en: [
      {
        id: 'phil-compassion',
        icon: 'heartHandshake',
        title: 'Compassionate Care',
        description:
          'Healthcare built on trust, empathy, and standing beside families when it matters most.',
        detail: 'Core clinical value',
      },
      {
        id: 'phil-accessible',
        icon: 'coins',
        title: 'Accessible Healthcare',
        description:
          'Making quality pediatric guidance reachable through the ₹1 Sunday checkup initiative.',
        detail: 'Every Sunday · Bilaspur',
      },
      {
        id: 'phil-learning',
        icon: 'bookOpen',
        title: 'Continuous Learning',
        description:
          'Advancing newborn and child care through ongoing medical education and clinical training.',
        detail: 'Evidence-based practice',
        ctaLabel: 'Health Articles',
        ctaHref: '/health-articles',
      },
    ],
    hi: [
      {
        id: 'phil-compassion',
        icon: 'heartHandshake',
        title: 'करुणामय देखभाल',
        description:
          'विश्वास, सहानुभूति और हर कठिन परिस्थिति में परिवारों के साथ खड़े रहने पर आधारित सेवा।',
        detail: 'मुख्य चिकित्सा मूल्य',
      },
      {
        id: 'phil-accessible',
        icon: 'coins',
        title: 'सुलभ स्वास्थ्य सेवा',
        description:
          '₹1 रविवार जांच पहल के माध्यम से हर परिवार तक गुणवत्तापूर्ण बाल स्वास्थ्य मार्गदर्शन।',
        detail: 'प्रत्येक रविवार · बिलासपुर',
      },
      {
        id: 'phil-learning',
        icon: 'bookOpen',
        title: 'निरंतर सीखना',
        description:
          'निरंतर चिकित्सा शिक्षा और नैदानिक प्रशिक्षण के माध्यम से बेहतर नवजात एवं बाल देखभाल।',
        detail: 'प्रमाण-आधारित अभ्यास',
        ctaLabel: 'स्वास्थ्य लेख',
        ctaHref: '/health-articles',
      },
    ],
  },
};
