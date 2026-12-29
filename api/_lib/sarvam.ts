import { GoogleGenAI } from '@google/genai';

export const ALLOWED_LANGUAGES = [
  'te-IN',
  'hi-IN',
  'ta-IN',
  'kn-IN',
  'mr-IN',
  'bn-IN',
  'en-IN',
] as const;

export type SupportedLanguageCode = (typeof ALLOWED_LANGUAGES)[number];

export interface LanguageMetadata {
  name: string;
  romanStyle: string;
  nativeScript: string;
  speaker: string;
  demoQuery: string;
  demoDisplayText: string;
  demoSpeechText: string;
  demoFollowUps: string[];
}

export const LANGUAGE_META: Record<SupportedLanguageCode, LanguageMetadata> = {
  'te-IN': {
    name: 'Telugu',
    romanStyle: 'Tenglish (Telugu written in English letters)',
    nativeScript: 'Telugu script (తెలుగు)',
    speaker: 'kavitha',
    demoQuery: 'Naku B.Tech 2nd year ki eh scholarships vastayi?',
    demoDisplayText:
      'Namaskaram Sai! Mee Andhra Pradesh OBC profile (B.Tech 2nd year, 84%, Rs 1,80,000 income) prakaram meeru 3 mukhyamaina schemes ki eligible: AP Jagananna Vidya Deevena (full tuition reimbursement, Rs 65,000/yr), Vasathi Deevena (hostel & mess Rs 20,000/yr), mariyu Central Sector Merit Scheme (Rs 12,000/yr). Mottam annual benefit Rs 97,000 varaku ravochu.',
    demoSpeechText:
      'నమస్కారం సాయి. మీ ఆంధ్రప్రదేశ్ బీసీ ప్రొఫైల్ ప్రకారం, మీరు మూడు ముఖ్యమైన స్కాలర్‌షిప్‌లకు అర్హులు. మొదటిది జగనన్న విద్యా దీవెన, ఏడాదికి అరవై ఐదు వేల రూపాయల వరకు ట్యూషన్ ఫీజు రీయింబర్స్‌మెంట్. రెండవది వసతి దీవెన, ఇరవై వేల రూపాయలు. మూడవది సెంట్రల్ సెక్టార్ స్కాలర్‌షిప్, పన్నెండు వేల రూపాయలు. మొత్తం ఏడాదికి తొంభై ఏడు వేల రూపాయల వరకు సహాయం పొందవచ్చు.',
    demoFollowUps: [
      'Vidya Deevena documents list cheppandi',
      'Jnanabhumi portal lo ela apply cheyali?',
      'Last date eppudu undi?',
    ],
  },
  'hi-IN': {
    name: 'Hindi',
    romanStyle: 'Hinglish (Hindi written in English letters)',
    nativeScript: 'Devanagari script (हिन्दी)',
    speaker: 'priya',
    demoQuery: 'Mere liye best B.Tech scholarships aur total amount batao',
    demoDisplayText:
      'Namaste Sai! Aapke profile (OBC, B.Tech 2nd year, 84%, Rs 1,80,000 annual income) ke hisab se aap 3 top scholarships ke liye eligible hain: Post-Matric Fee Reimbursement (Rs 65,000/yr), Hostel Maintenance Grant (Rs 20,000/yr), aur Central Sector Merit Scholarship (Rs 12,000/yr). Kul milakar aapko har saal Rs 97,000 tak mil sakte hain.',
    demoSpeechText:
      'नमस्ते सई। आपकी प्रोफाइल के अनुसार आप तीन मुख्य छात्रवृत्तियों के लिए पात्र हैं। पोस्ट मैट्रिक शुल्क प्रतिपूर्ति से पैंसठ हजार रुपये, हॉस्टल सहायता से बीस हजार रुपये, और केंद्रीय मेरिट छात्रवृत्ति से बारह हजार रुपये। कुल मिलाकर आपको प्रति वर्ष सत्तानवे हजार रुपये तक मिल सकते हैं।',
    demoFollowUps: [
      'Income certificate kitna purana chalega?',
      'NSP portal registration steps kya hain?',
      'Renewal kab karna hoga?',
    ],
  },
  'ta-IN': {
    name: 'Tamil',
    romanStyle: 'Tanglish (Tamil written in English letters)',
    nativeScript: 'Tamil script (தமிழ்)',
    speaker: 'kavya',
    demoQuery: 'En profile-kku enna scholarship money kidaikkum?',
    demoDisplayText:
      'Vanakkam Sai! Ungal OBC, B.Tech 2nd year (84%, Rs 1,80,000 income) vivarangal padi, 3 mukkiya thittangalil neengal thagudhi perugireergal: state tuition fee udhavi (Rs 65,000/yr), hostel vazhkkai selavu (Rs 20,000/yr), matrum Central Sector Merit (Rs 12,000/yr). Tamil Nadu students-kku BC/MBC Post-Matric matrum Pudhumai Penn / Tamil Pudhalvan thittangalum Discovery page-il ullana.',
    demoSpeechText:
      'வணக்கம் சாய். உங்கள் கல்வி மற்றும் வருமான விவரங்களின்படி, மூன்று முக்கிய உதவித்தொகை திட்டங்களுக்கு நீங்கள் தகுதி பெறுகிறீர்கள். கல்வி கட்டண உதவி அறுபத்தைந்து ஆயிரம் ரூபாய், விடுதி உதவி இருபது ஆயிரம் ரூபாய், மற்றும் மத்திய தகுதி உதவித்தொகை பன்னிரண்டு ஆயிரம் ரூபாய். ஆண்டுக்கு மொத்தம் தொண்ணூற்று ஏழு ஆயிரம் ரூபாய் வரை கிடைக்கும்.',
    demoFollowUps: [
      'Tamil Nadu BC scholarship documents enna?',
      'Aadhaar bank seeding eppadi check panradhu?',
      'Deadline date eppo?',
    ],
  },
  'kn-IN': {
    name: 'Kannada',
    romanStyle: 'Kanglish (Kannada written in English letters)',
    nativeScript: 'Kannada script (ಕನ್ನಡ)',
    speaker: 'shruti',
    demoQuery: 'Nanna OBC B.Tech profile ge yava scholarship sigutte?',
    demoDisplayText:
      'Namaskara Sai! Nimma OBC, B.Tech 2nd year, 84%, Rs 1,80,000 varshika adaya profile prakara, neevu 3 mukhya scholarship galige arharagiddiri: Tuition Fee Reimbursement (Rs 65,000/yr), Hostel Grant (Rs 20,000/yr), mattu Central Sector Merit (Rs 12,000/yr). Karnataka vidyarthigalige SSP Vidyasiri mattu Fee Concession schemes kooda labhyavide.',
    demoSpeechText:
      'ನಮಸ್ಕಾರ ಸಾಯಿ. ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಪ್ರಕಾರ ನೀವು ಮೂರು ಮುಖ್ಯ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳಿಗೆ ಅರ್ಹರಾಗಿದ್ದೀರಿ. ಬೋಧನಾ ಶುಲ್ಕ ಮರುಪಾವತಿಯಿಂದ ಅರವತ್ತೈದು ಸಾವಿರ ರೂಪಾಯಿ, ವಸತಿ ನಿಲಯ ಸಹಾಯದಿಂದ ಇಪ್ಪತ್ತು ಸಾವಿರ ರೂಪಾಯಿ, ಮತ್ತು ಕೇಂದ್ರ ಮೆರಿಟ್ ವಿದ್ಯಾರ್ಥಿವೇತನದಿಂದ ಹನ್ನೆರಡು ಸಾವಿರ ರೂಪಾಯಿ. ಒಟ್ಟು ವರ್ಷಕ್ಕೆ ತೊಂಬತ್ತೇಳು ಸಾವಿರ ರೂಪಾಯಿಗಳವರೆಗೆ ಪಡೆಯಬಹುದು.',
    demoFollowUps: [
      'SSP portal eKYC hege maduvudu?',
      'Yava documents upload madabeku?',
      'Vidyasiri renewal process enu?',
    ],
  },
  'mr-IN': {
    name: 'Marathi',
    romanStyle: 'Minglish (Marathi written in English letters)',
    nativeScript: 'Devanagari script (मराठी)',
    speaker: 'roopa',
    demoQuery: 'Mazyasathi kontya scholarships ani kiti paise milatil?',
    demoDisplayText:
      'Namaskar Sai! Tumchya OBC, B.Tech 2nd year, 84%, Rs 1,80,000 utpanna mahitinusar, tumhi 3 pramukh scholarships sathi patra aahat: Tuition Fee Reimbursement (Rs 65,000/yr), Hostel Allowance (Rs 20,000/yr), ani Central Sector Merit (Rs 12,000/yr). Maharashtra vidyarthyansathi MahaDBT Rajarshi Shahu ani OBC Post-Matric yojana suddha upalabdha aahet.',
    demoSpeechText:
      'नमस्कार सई. तुमच्या प्रोफाइलनुसार तुम्ही तीन मुख्य शिष्यवृत्तींसाठी पात्र आहात. शिक्षण शुल्क प्रतिपूर्तीतून पासष्ठ हजार रुपये, वसतिगृह सहाय्यातून वीस हजार रुपये, आणि केंद्रीय गुणवत्ता शिष्यवृत्तीतून बारा हजार रुपये. दरवर्षी एकूण सत्त्याण्णव हजार रुपयांपर्यंत मदत मिळू शकते.',
    demoFollowUps: [
      'MahaDBT portal var arj kasa karaycha?',
      'Utpanna dakhla kiti varshancha lagto?',
      'Shevatchi tarikh kay aahe?',
    ],
  },
  'bn-IN': {
    name: 'Bengali',
    romanStyle: 'Banglish (Bengali written in English letters)',
    nativeScript: 'Bengali script (বাংলা)',
    speaker: 'rupali',
    demoQuery: 'Amar B.Tech 2nd year er jonno ki ki scholarship pabo?',
    demoDisplayText:
      'Nomoshkar Sai! Apnar OBC, B.Tech 2nd year, 84%, Rs 1,80,000 ay-er profile onujayi, apni 3-ti pradhan scholarship-er jonno joggo: Tuition Fee Reimbursement (Rs 65,000/yr), Hostel Grant (Rs 20,000/yr), ar Central Sector Merit (Rs 12,000/yr). West Bengal-er chhatra-chhatrider jonno Swami Vivekananda SVMCM (Rs 60,000/yr) o Aikyashree scheme-o Discovery tab-e royeche.',
    demoSpeechText:
      'নমস্কার সঈ। আপনার প্রোফাইল অনুযায়ী আপনি তিনটি প্রধান বৃত্তির জন্য যোগ্য। টিউশন ফি মকুব থেকে পঁয়ষট্টি হাজার টাকা, হোস্টেল অনুদান থেকে কুড়ি হাজার টাকা, এবং কেন্দ্রীয় মেধা বৃত্তি থেকে বারো হাজার টাকা। বছরে মোট সাতানব্বই হাজার টাকা পর্যন্ত সহায়তা পেতে পারেন।',
    demoFollowUps: [
      'SVMCM application ki ki kagoj lagbe?',
      'Bank DBT link kivabe korbo?',
      'Application status kivabe dekhbo?',
    ],
  },
  'en-IN': {
    name: 'English',
    romanStyle: 'Clear Indian English',
    nativeScript: 'English',
    speaker: 'shubh',
    demoQuery: 'Which scholarships match my profile and what is the total annual benefit?',
    demoDisplayText:
      'Hello Sai! Based on your Andhra Pradesh OBC profile (B.Tech 2nd year, 84% marks, Rs 1,80,000 annual family income), you qualify for 3 major scholarships: Jagananna Vidya Deevena (Rs 65,000/yr full tuition fee reimbursement), Jagananna Vasathi Deevena (Rs 20,000/yr hostel and mess grant), and the Central Sector Merit Scheme (Rs 12,000/yr). Together, that brings your estimated annual support to Rs 97,000.',
    demoSpeechText:
      'Hello Sai. Based on your Andhra Pradesh OBC profile, studying B Tech second year with eighty four percent marks and annual family income of one lakh eighty thousand rupees, you qualify for three scholarships totaling ninety seven thousand rupees per year. These are Jagananna Vidya Deevena for sixty five thousand rupees, Vasathi Deevena for twenty thousand rupees, and the Central Sector Merit Scheme for twelve thousand rupees.',
    demoFollowUps: [
      'List all mandatory documents for Vidya Deevena',
      'Walk me through the Jnanabhumi portal steps',
      'Which schemes are open across other Indian states?',
    ],
  },
};

export const ALLOWED_SPEAKERS = new Set([
  'shubh', 'aditya', 'rahul', 'rohan', 'amit', 'dev', 'ratan', 'varun', 'manan',
  'sumit', 'kabir', 'aayan', 'ashutosh', 'advait', 'anand', 'tarun', 'sunny',
  'mani', 'gokul', 'vijay', 'mohit', 'rehan', 'soham', 'ritu', 'priya', 'neha',
  'pooja', 'simran', 'kavya', 'ishita', 'shreya', 'roopa', 'tanya', 'shruti',
  'suhani', 'kavitha', 'rupali',
]);

export function isValidLang(code: unknown): code is SupportedLanguageCode {
  return typeof code === 'string' && (ALLOWED_LANGUAGES as readonly string[]).includes(code);
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

export async function callSarvamTts(
  text: string,
  languageCode: SupportedLanguageCode,
  speaker?: string,
  pace?: number
): Promise<{ audioBase64: string; requestId?: string }> {
  const sarvamKey = process.env.SARVAM_API_KEY;
  if (!sarvamKey) {
    const err = new Error(
      'SARVAM_API_KEY is not configured on the server. Add it in Settings → Secrets to enable Sarvam AI Text-to-Speech (bulbul:v3).'
    ) as Error & { statusCode?: number };
    err.statusCode = 503;
    throw err;
  }

  const chosenSpeaker =
    speaker && ALLOWED_SPEAKERS.has(speaker)
      ? speaker
      : LANGUAGE_META[languageCode].speaker;

  const safePace =
    typeof pace === 'number' && Number.isFinite(pace)
      ? Math.min(2.0, Math.max(0.5, pace))
      : 1.0;

  const response = await fetch('https://api.sarvam.ai/text-to-speech', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-subscription-key': sarvamKey,
    },
    body: JSON.stringify({
      text: text.slice(0, 2400),
      language_code: languageCode,
      model: 'bulbul:v3',
      speaker: chosenSpeaker,
      pace: safePace,
      speech_sample_rate: 24000,
      enable_preprocessing: true,
    }),
  });

  const rawBody = await response.text();
  if (!response.ok) {
    let message = `Sarvam TTS error (HTTP ${response.status})`;
    try {
      const parsed = JSON.parse(rawBody);
      message = parsed?.error?.message || parsed?.message || parsed?.detail || message;
    } catch {
      if (rawBody) message = `${message}: ${rawBody.slice(0, 200)}`;
    }
    const err = new Error(message) as Error & { statusCode?: number };
    err.statusCode = response.status;
    throw err;
  }

  const data = JSON.parse(rawBody) as { audios?: string[]; request_id?: string };
  if (!Array.isArray(data.audios) || !data.audios[0]) {
    throw new Error('Sarvam TTS returned no audio data in response.');
  }

  return { audioBase64: data.audios[0], requestId: data.request_id };
}
