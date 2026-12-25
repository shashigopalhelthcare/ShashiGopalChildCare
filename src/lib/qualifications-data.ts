export type QualificationIconKey =
  | 'graduationCap'
  | 'stethoscope'
  | 'baby'
  | 'globe'
  | 'award';

export interface QualificationCardItem {
  id: string;
  year: string;
  degree: string;
  institution: string;
  details: string;
  icon: QualificationIconKey;
  isPlaceholder?: boolean;
}

/**
 * Verified bilingual academic journey for Dr. Roshan Shukla in chronological order.
 * Qualification years are omitted until confirmed by the client.
 */
export const DOCTOR_QUALIFICATIONS: {
  en: QualificationCardItem[];
  hi: QualificationCardItem[];
} = {
  en: [
    {
      id: 'qual-mbbs',
      year: '',
      degree: 'MBBS',
      institution: 'Kasturba Medical College (KMC)',
      details: 'Manipal, Karnataka',
      icon: 'graduationCap',
    },
    {
      id: 'qual-md',
      year: '',
      degree: 'MD – Paediatrics',
      institution: 'IMC, Indore',
      details: 'Postgraduate specialisation in child and adolescent medicine.',
      icon: 'stethoscope',
    },
    {
      id: 'qual-sr',
      year: '',
      degree: 'Senior Residency',
      institution: 'Government Medical College, CIMS',
      details: 'Bilaspur, Chhattisgarh',
      icon: 'award',
    },
    {
      id: 'qual-fellowship',
      year: '',
      degree: 'Fellowship in Neonatology',
      institution: 'SSB, Bilaspur',
      details: 'Focused clinical training in newborn and neonatal intensive care.',
      icon: 'baby',
    },
    {
      id: 'qual-neopocus',
      year: '',
      degree: 'Advanced Training – NEOPOCUS',
      institution: 'Neonatal Point-of-Care Ultrasound',
      details: 'Specialised bedside ultrasound assessment in newborn care.',
      icon: 'globe',
    },
  ],
  hi: [
    {
      id: 'qual-mbbs',
      year: '',
      degree: 'MBBS',
      institution: 'कस्तूरबा मेडिकल कॉलेज (KMC)',
      details: 'मणिपाल, कर्नाटक',
      icon: 'graduationCap',
    },
    {
      id: 'qual-md',
      year: '',
      degree: 'MD – बाल रोग (Paediatrics)',
      institution: 'IMC, इंदौर',
      details: 'बाल एवं किशोर चिकित्सा में स्नातकोत्तर विशेषज्ञता।',
      icon: 'stethoscope',
    },
    {
      id: 'qual-sr',
      year: '',
      degree: 'सीनियर रेजिडेंसी',
      institution: 'शासकीय चिकित्सा महाविद्यालय, CIMS',
      details: 'बिलासपुर, छत्तीसगढ़',
      icon: 'award',
    },
    {
      id: 'qual-fellowship',
      year: '',
      degree: 'नियोनेटोलॉजी में फ़ेलोशिप',
      institution: 'SSB, बिलासपुर',
      details: 'नवजात शिशु देखभाल एवं गहन चिकित्सा में विशेष प्रशिक्षण।',
      icon: 'baby',
    },
    {
      id: 'qual-neopocus',
      year: '',
      degree: 'उन्नत प्रशिक्षण – NEOPOCUS',
      institution: 'नियोनेटल पॉइंट-ऑफ-केयर अल्ट्रासाउंड',
      details: 'नवजात देखभाल में बेडसाइड अल्ट्रासाउंड मूल्यांकन प्रशिक्षण।',
      icon: 'globe',
    },
  ],
};
