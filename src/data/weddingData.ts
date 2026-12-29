export interface WeddingPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  marathiCaption: string;
}

export interface SceneNavItem {
  id: string;
  label: string;
  marathiLabel: string;
  isLight?: boolean;
}

export interface CustomWeddingDetails {
  brideFather: string;
  brideMother: string;
  brideGrandparents: string;
  groomFather: string;
  groomMother: string;
  groomGrandparents: string;
  parkingInfo: string;
  nearbyLandmark: string;
  contactInfo: string;
}

export interface MarathiRitualSlide {
  id: 'antarpat' | 'mangalashtak' | 'akshata' | 'saptapadi';
  marathiTitle: string;
  englishTitle: string;
  subtitle: string;
  meaning: string;
  imageSrc: string;
  imageAlt: string;
  videoMp4: string;
  videoWebm: string;
  posterSrc: string;
  theme: 'maroon' | 'plum' | 'emerald' | 'saffron';
}

export interface SaptapadiVow {
  step: number;
  marathiNum: string;
  marathiTitle: string;
  englishTitle: string;
  promise: string;
}

export const CONFIRMED_WEDDING = {
  brideFirst: 'Vaidehi',
  brideLast: 'Jahagirdar',
  brideFull: 'Vaidehi Jahagirdar',
  groomFirst: 'Aniruddha',
  groomLast: 'Tapkire',
  groomFull: 'Aniruddha Tapkire',
  dateEnglish: '27 January 2027',
  dateMarathi: '२७ जानेवारी २०२७',
  dayEnglish: 'Wednesday',
  dayMarathi: 'बुधवार',
  muhuratEnglish: '9:56 AM',
  muhuratMarathi: 'सकाळी ९:५६ वाजता',
  timezone: 'Asia/Kolkata',
  venueName: 'Eternia Banquet Hall',
  venueAddress: 'Trimurti Nagar, Nagpur, Maharashtra, India',
  mainTagline: 'TWO SOULS. ONE PROMISE. FOREVER BEGINS.',
  marathiEmotionalTagline: 'सप्तपदीच्या सात पावलांनी, सुरू होईल नव्या आयुष्याची कहाणी.',
  marathiCoupleLine: 'एक नातं प्रेमाचं, एक सोहळा आनंदाचा.',
} as const;

export const GENERATED_ASSETS = {
  ganpatiOpeningBg: '/src/assets/images/ganpati_opening_bg_1798023644265.jpg',
  ganpatiOpenEyes: '/src/assets/images/ganpati_open_eyes_1798025244246.jpg',
  mandapRevealHero: '/src/assets/images/mandap_reveal_hero_1798023648578.jpg',
  paithaniSilkTexture: '/src/assets/images/paithani_silk_texture_1798023649882.jpg',
  ritualAntarpat: '/src/assets/images/ritual_antarpat_1798025247639.jpg',
  ritualMangalashtak: '/src/assets/images/ritual_mangalashtak_1798025245904.jpg',
  ritualAkshata: '/src/assets/images/ritual_akshata_1798025245041.jpg',
  ritualSaptapadi: '/src/assets/images/ritual_saptapadi_1798025247682.jpg',
} as const;

// Strictly real uploaded photographs of Vaidehi & Aniruddha — untouched and preserved
export const COUPLE_PHOTOS: WeddingPhoto[] = [
  {
    id: 'forehead-touch',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-23_at_4.26.46_PM_0b01dd70.jpeg',
    alt: 'Aniruddha gently touching foreheads with Vaidehi while holding her hennaed hand',
    caption: 'A Quiet Promise',
    marathiCaption: 'नजरेतले प्रेम आणि हातात हात',
  },
  {
    id: 'royal-seated',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-23_at_4.26.46_PM__4__e9f7c8f2.jpeg',
    alt: 'Vaidehi and Aniruddha smiling warmly beneath the floral arch wearing rose and jasmine garlands',
    caption: 'Vaidehi & Aniruddha',
    marathiCaption: 'शुभकार्याची मंगल सुरुवात',
  },
  {
    id: 'floral-gaze',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-23_at_4.26.46_PM__3__d5be85fe.jpeg',
    alt: 'Vaidehi and Aniruddha seated beneath a floral arch looking fondly at each other in rose garlands',
    caption: 'Better Together',
    marathiCaption: 'एकमेकांची साथ, जन्माची गाठ',
  },
  {
    id: 'hands-rings',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-23_at_4.26.46_PM__1__b8e87994.jpeg',
    alt: 'Close-up of Vaidehi and Aniruddha holding hands wearing their engagement rings with intricate mehendi',
    caption: 'Together Forever',
    marathiCaption: 'हातात हात, आयुष्यभराची साथ',
  },
  {
    id: 'hands-rings-va',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-29_at_5.39.27_PM__1__ba9d8fe5.jpeg',
    alt: 'Close-up of Vaidehi and Aniruddha holding hands wearing their engagement rings with V and A monogram mehendi',
    caption: 'Two Families, One Promise',
    marathiCaption: 'हातात हात, आयुष्यभराची साथ',
  },
  {
    id: 'cake-va',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-23_at_4.26.46_PM__2__b08172f1.jpeg',
    alt: 'Vaidehi and Aniruddha smiling behind their floral engagement cake framed by marigold and rose petal initials V and A',
    caption: 'Celebrating Love',
    marathiCaption: 'आनंदाचा गोड क्षण',
  },
];

export const FAMILY_PHOTOS = {
  brideFather: {
    src: '/assets/aistudio/family-bride-father-shyamkant.jpg?v=2',
    alt: 'Shyamkant Jahagirdar, father of the bride, wearing a pink patterned kurta and traditional orange topi',
  },
  brideMother: {
    src: '/assets/aistudio/family-bride-mother-manali.jpg?v=2',
    alt: 'Manali Jahagirdar, mother of the bride, wearing a red and pink Paithani silk saree with pearl necklace',
  },
  groomFather: {
    src: '/assets/aistudio/family-groom-father-sanjay.jpg?v=2',
    alt: 'Sanjay Tapkire, father of the groom, wearing a cream embroidered kurta and traditional orange topi',
  },
  groomMother: {
    src: '/assets/aistudio/family-groom-mother-dipal.jpg?v=2',
    alt: 'Dipal Tapkire, mother of the groom, wearing a hot pink silk saree and traditional Marathi nath',
  },
  bothFamiliesGroup: {
    src: '/assets/aistudio/family-both-group.jpg',
    alt: 'Vaidehi Jahagirdar and Aniruddha Tapkire standing warmly with both families beneath the floral wedding arch',
  },
} as const;

export function getPhotoById(id: string): WeddingPhoto {
  return COUPLE_PHOTOS.find((p) => p.id === id) ?? COUPLE_PHOTOS[0];
}

export const SCENE_NAV: SceneNavItem[] = [
  { id: 'opening', label: 'Opening', marathiLabel: 'प्रारंभ' },
  { id: 'details', label: 'Wedding Details', marathiLabel: 'शुभविवाह' },
  { id: 'venue', label: 'Venue Map', marathiLabel: 'स्थळ', isLight: true },
  { id: 'families', label: 'Families', marathiLabel: 'परिवार' },
  { id: 'traditions', label: 'Four Rituals', marathiLabel: 'चार विधी' },
  { id: 'closing', label: 'Blessings', marathiLabel: 'आशीर्वाद' },
];

export const SAPTAPADI_VOWS: SaptapadiVow[] = [
  {
    step: 1,
    marathiNum: '१',
    marathiTitle: 'अन्न आणि पोषण',
    englishTitle: 'Nourishment',
    promise: 'To care for each other and always keep our home filled with warmth and sustenance.',
  },
  {
    step: 2,
    marathiNum: '२',
    marathiTitle: 'बल आणि धैर्य',
    englishTitle: 'Strength',
    promise: 'To stand beside one another in courage, supporting body, mind, and spirit.',
  },
  {
    step: 3,
    marathiNum: '३',
    marathiTitle: 'समृद्धी आणि धन',
    englishTitle: 'Prosperity',
    promise: 'To build a life of honest abundance and share our blessings with gratitude.',
  },
  {
    step: 4,
    marathiNum: '४',
    marathiTitle: 'सौख्य आणि एकोपा',
    englishTitle: 'Harmony',
    promise: 'To nurture peace, respect, and quiet joy through every season of life.',
  },
  {
    step: 5,
    marathiNum: '५',
    marathiTitle: 'कुटुंब आणि संतान',
    englishTitle: 'Family',
    promise: 'To honour both families and raise a loving home rooted in kindness and tradition.',
  },
  {
    step: 6,
    marathiNum: '६',
    marathiTitle: 'आरोग्य आणि शांती',
    englishTitle: 'Good Health',
    promise: 'To walk together in wellness, balance, and serene companionship.',
  },
  {
    step: 7,
    marathiNum: '७',
    marathiTitle: 'अखंड मैत्री',
    englishTitle: 'Lifelong Friendship',
    promise: 'To remain each other’s closest friend, confidant, and partner forever.',
  },
];

export const MARATHI_RITUAL_SLIDES: MarathiRitualSlide[] = [
  {
    id: 'antarpat',
    marathiTitle: 'अंतरपाट',
    englishTitle: 'Antarpat',
    subtitle: 'The Sacred Silk Veil',
    meaning:
      'Before the muhurat, a decorated silk cloth is held between the bride and groom so they do not see each other yet. At the auspicious moment, the cloth is lowered and the couple exchanges their first joyful glance as partners.',
    imageSrc: GENERATED_ASSETS.ritualAntarpat,
    imageAlt:
      'Ornate crimson and saffron silk Maharashtrian Antarpat cloth with antique gold zari border draped across carved wooden mandap pillars with mango leaves and jasmine garlands',
    videoMp4: '/videos/antarpat.mp4',
    videoWebm: '/videos/antarpat.webm',
    posterSrc: '/videos/antarpat-poster.jpg',
    theme: 'maroon',
  },
  {
    id: 'mangalashtak',
    marathiTitle: 'मंगलाष्टके',
    englishTitle: 'Mangalashtak',
    subtitle: 'Eight Auspicious Chants',
    meaning:
      'While the Antarpat is held up, priests and elders sing eight sacred Marathi and Sanskrit verses invoking blessings from ancestors and deities. The final verse builds to the cheerful call of “Shubhmangal Savdhan.”',
    imageSrc: GENERATED_ASSETS.ritualMangalashtak,
    imageAlt:
      'Traditional sacred wedding chanting scroll tied with red and yellow kalava thread beside a brass temple bell, copper kalash with mango leaves, glowing diya lamp, and fresh jasmine flowers',
    videoMp4: '/videos/mangalashtak.mp4',
    videoWebm: '/videos/mangalashtak.webm',
    posterSrc: '/videos/mangalashtak-poster.jpg',
    theme: 'plum',
  },
  {
    id: 'akshata',
    marathiTitle: 'अक्षता',
    englishTitle: 'Akshata',
    subtitle: 'Blessings of Abundance',
    meaning:
      'Unbroken grains of rice tinted with turmeric and kumkum are handed to guests alongside flower petals. As the Antarpat parts at the muhurat, everyone showers Akshata over the couple to wish them wholeness and prosperity.',
    imageSrc: GENERATED_ASSETS.ritualAkshata,
    imageAlt:
      'Antique hammered brass pooja thali resting on emerald Paithani silk filled with golden turmeric-tinted akshata rice grains, red kumkum, marigold petals, rose petals, and betel leaves beside a glowing diya',
    videoMp4: '/videos/akshata.mp4',
    videoWebm: '/videos/akshata.webm',
    posterSrc: '/videos/akshata-poster.jpg',
    theme: 'emerald',
  },
  {
    id: 'saptapadi',
    marathiTitle: 'सप्तपदी',
    englishTitle: 'Saptapadi',
    subtitle: 'Seven Sacred Steps Around Agni',
    meaning:
      'With the sacred fire (Agni) as witness, the couple walks seven steps together, touching seven small mounds of rice beside the havan kund. Each step seals a vow of nourishment, strength, prosperity, harmony, family, health, and friendship.',
    imageSrc: GENERATED_ASSETS.ritualSaptapadi,
    imageAlt:
      'Glowing copper havan kund sacred fire altar inside a marigold and jasmine decorated Maharashtrian mandap with seven neat small mounds of auspicious rice grains lined beside the fire',
    videoMp4: '/videos/saptapadi.mp4',
    videoWebm: '/videos/saptapadi.webm',
    posterSrc: '/videos/saptapadi-poster.jpg',
    theme: 'saffron',
  },
];

export const DEFAULT_CUSTOM_DETAILS: CustomWeddingDetails = {
  brideFather: 'Shyamkant Jahagirdar',
  brideMother: 'Manali Jahagirdar',
  brideGrandparents: '',
  groomFather: 'Sanjay Tapkire',
  groomMother: 'Dipal Tapkire',
  groomGrandparents: '',
  parkingInfo: '',
  nearbyLandmark: '',
  contactInfo: '',
};

export async function loadSharedCustomDetails(
  isHostMode = false,
): Promise<CustomWeddingDetails> {
  const endpoints = isHostMode
    ? ['/api/details', '/uploads/wedding-details.json']
    : ['/uploads/wedding-details.json', '/api/details'];

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, { cache: 'no-store' });
      if (!res.ok) continue;
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('json')) continue;
      const parsed = (await res.json()) as Partial<CustomWeddingDetails>;
      return {
        ...DEFAULT_CUSTOM_DETAILS,
        ...parsed,
        brideFather: parsed.brideFather?.trim()
          ? parsed.brideFather
          : DEFAULT_CUSTOM_DETAILS.brideFather,
        brideMother: parsed.brideMother?.trim()
          ? parsed.brideMother
          : DEFAULT_CUSTOM_DETAILS.brideMother,
        groomFather: parsed.groomFather?.trim()
          ? parsed.groomFather
          : DEFAULT_CUSTOM_DETAILS.groomFather,
        groomMother: parsed.groomMother?.trim()
          ? parsed.groomMother
          : DEFAULT_CUSTOM_DETAILS.groomMother,
      };
    } catch {
      // Try next endpoint
    }
  }

  return DEFAULT_CUSTOM_DETAILS;
}

export async function saveSharedCustomDetails(
  details: CustomWeddingDetails,
): Promise<CustomWeddingDetails> {
  let res: Response;
  try {
    res = await fetch('/api/details', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(details),
    });
  } catch {
    throw new Error(
      'Unable to save family details permanently. Please verify your server or Cloudflare KV storage connection and try again.',
    );
  }

  let payload: (Partial<CustomWeddingDetails> & { error?: string }) | null = null;
  try {
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (contentType.includes('json')) {
      payload = (await res.json()) as Partial<CustomWeddingDetails> & { error?: string };
    }
  } catch {
    payload = null;
  }

  if (!res.ok) {
    throw new Error(
      payload?.error ||
        'Could not save family details permanently to shared storage. On Cloudflare Workers, make sure the WEDDING_KV namespace binding is connected.',
    );
  }

  return {
    ...DEFAULT_CUSTOM_DETAILS,
    ...payload,
  };
}
