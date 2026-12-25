-- supabase/seed.dev.sql
-- DEVELOPMENT-ONLY SEED DATA (Do NOT use unverified placeholders as production client facts)

INSERT INTO public.site_settings (key, value_en, value_hi)
VALUES
  (
    'hospital_info',
    '{"name": "Shashi Gopal Health Care", "city": "Bilaspur, Chhattisgarh", "address": "[PENDING CLIENT INPUT: Verified Address]", "phone": "[PENDING CLIENT INPUT: Phone]", "email": "[PENDING CLIENT INPUT: Email]", "opd_timings": "[PENDING CLIENT INPUT: OPD Timings]"}'::jsonb,
    '{"name": "शशि गोपाल हेल्थ केयर", "city": "बिलासपुर, छत्तीसगढ़", "address": "[प्रतीक्षारत: सत्यापित पता]", "phone": "[प्रतीक्षारत: फ़ोन]", "email": "[प्रतीक्षारत: ईमेल]", "opd_timings": "[प्रतीक्षारत: ओपीडी समय]"}'::jsonb
  ),
  (
    'doctor_profile',
    '{"name": "Dr. Roushan Shukla", "specialization": "Child Care Specialist", "role": "Clinician, Researcher & Medical Educator", "bio": "[DEV SEED] Dr. Roushan Shukla leads pediatric care at Shashi Gopal Health Care, Bilaspur, with international medical journal publications and postgraduate resident & neonatology fellow mentorship."}'::jsonb,
    '{"name": "डॉ. रौशन शुक्ला", "specialization": "बाल रोग विशेषज्ञ", "role": "चिकित्सक, शोधकर्ता एवं चिकित्सा शिक्षक", "bio": "[DEV SEED] डॉ. रौशन शुक्ला बिलासपुर में बाल स्वास्थ्य सेवा का नेतृत्व करते हैं तथा अंतरराष्ट्रीय चिकित्सा शोध व स्नातकोत्तर शिक्षण से जुड़े हैं।"}'::jsonb
  ),
  (
    'checkup_program',
    '{"title": "Daily ₹1 Checkup Initiative", "schedule": "[PENDING CLIENT INPUT: Daily ₹1 Checkup Timings]", "notes": "Informational overview only. No online appointment booking."}'::jsonb,
    '{"title": "दैनिक ₹1 जांच पहल", "schedule": "[प्रतीक्षारत: दैनिक ₹1 जांच का समय]", "notes": "केवल सूचनात्मक विवरण। ऑनलाइन बुकिंग उपलब्ध नहीं है।"}'::jsonb
  ),
  (
    'appearance',
    '{"primary_color": "#4E2A5E", "canvas_color": "#F7F6EF", "accent_green": "#2D6A4F", "accent_red": "#B33939", "logo_url": ""}'::jsonb,
    '{"primary_color": "#4E2A5E", "canvas_color": "#F7F6EF", "accent_green": "#2D6A4F", "accent_red": "#B33939", "logo_url": ""}'::jsonb
  ),
  (
    'seo',
    '{"meta_title": "Shashi Gopal Health Care — Bilaspur, Chhattisgarh", "meta_description": "Child healthcare by Dr. Roushan Shukla, Akshya Patra cow welfare, and Mission 2040 in Bilaspur."}'::jsonb,
    '{"meta_title": "शशि गोपाल हेल्थ केयर — बिलासपुर, छत्तीसगढ़", "meta_description": "डॉ. रौशन शुक्ला द्वारा बाल स्वास्थ्य सेवा, अक्षय पात्र गो-सेवा और मिशन 2040।"}'::jsonb
  ),
  (
    'donation_coming_soon',
    '{"status": "coming_soon", "accepting_donations": false, "headline": "Coming Soon — Transparent Community Support"}'::jsonb,
    '{"status": "coming_soon", "accepting_donations": false, "headline": "शीघ्र आ रहा है — पारदर्शी सामुदायिक सहयोग"}'::jsonb
  )
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.announcements (initiative, title_en, title_hi, body_en, body_hi, is_pinned, status, published_at)
VALUES
  (
    'childcare',
    '[DEV SEED] Informational Website Notice',
    '[DEV SEED] सूचनात्मक वेबसाइट सूचना',
    'This website provides informational guidance only. No online appointment booking or medical records are offered.',
    'यह वेबसाइट केवल सूचनात्मक मार्गदर्शन प्रदान करती है। ऑनलाइन अपॉइंटमेंट बुकिंग उपलब्ध नहीं है।',
    TRUE,
    'draft',
    NOW()
  );
