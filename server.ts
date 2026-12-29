import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '2mb' }));

// Security headers suitable for AI Studio iframe preview
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const ALLOWED_LANGUAGES = [
  'te-IN',
  'hi-IN',
  'ta-IN',
  'kn-IN',
  'mr-IN',
  'bn-IN',
  'en-IN',
] as const;

type SupportedLanguageCode = (typeof ALLOWED_LANGUAGES)[number];

const LANGUAGE_META: Record<
  SupportedLanguageCode,
  {
    name: string;
    romanStyle: string;
    nativeScript: string;
    speaker: string;
    demoQuery: string;
    demoDisplayText: string;
    demoSpeechText: string;
    demoFollowUps: string[];
  }
> = {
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

const ALLOWED_SPEAKERS = new Set([
  'shubh', 'aditya', 'rahul', 'rohan', 'amit', 'dev', 'ratan', 'varun', 'manan',
  'sumit', 'kabir', 'aayan', 'ashutosh', 'advait', 'anand', 'tarun', 'sunny',
  'mani', 'gokul', 'vijay', 'mohit', 'rehan', 'soham', 'ritu', 'priya', 'neha',
  'pooja', 'simran', 'kavya', 'ishita', 'shreya', 'roopa', 'tanya', 'shruti',
  'suhani', 'kavitha', 'rupali',
]);

function isValidLang(code: unknown): code is SupportedLanguageCode {
  return typeof code === 'string' && (ALLOWED_LANGUAGES as readonly string[]).includes(code);
}

// Lazy Gemini AI client initialized with mandatory User-Agent header
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// Safe multer config for WAV/audio uploads (in-memory, max 10 MB)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedMimes = [
      'audio/wav',
      'audio/wave',
      'audio/x-wav',
      'audio/webm',
      'audio/ogg',
      'audio/mpeg',
      'audio/mp4',
      'audio/flac',
    ];
    if (allowedMimes.includes(file.mimetype) || file.originalname.toLowerCase().endsWith('.wav')) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported audio MIME type: ${file.mimetype}. Please record or upload a WAV file.`));
    }
  },
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    hasSarvamKey: Boolean(process.env.SARVAM_API_KEY),
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    languages: ALLOWED_LANGUAGES,
  });
});

// Synthesize speech via Sarvam AI bulbul:v3 helper
async function callSarvamTts(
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

  const safePace = typeof pace === 'number' && Number.isFinite(pace)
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

// POST /api/sarvam/stt — multipart WAV upload to Sarvam saaras:v4
app.post('/api/sarvam/stt', (req: Request, res: Response) => {
  upload.single('file')(req, res, async (uploadErr: unknown) => {
    if (uploadErr) {
      res.status(400).json({
        error: uploadErr instanceof Error ? uploadErr.message : 'Invalid audio upload.',
      });
      return;
    }

    const sarvamKey = process.env.SARVAM_API_KEY;
    if (!sarvamKey) {
      res.status(503).json({
        error:
          'SARVAM_API_KEY is not configured on the server. Add it in Settings → Secrets to enable Sarvam AI Speech-to-Text (saaras:v4).',
      });
      return;
    }

    if (!req.file || req.file.buffer.length === 0) {
      res.status(400).json({ error: 'No audio file received. Record your question and try again.' });
      return;
    }

    const langParam = req.body?.language_code;
    if (!isValidLang(langParam)) {
      res.status(400).json({ error: `Unsupported language_code. Choose one of: ${ALLOWED_LANGUAGES.join(', ')}` });
      return;
    }

    try {
      const formData = new FormData();
      const blob = new Blob([new Uint8Array(req.file.buffer)], {
        type: req.file.mimetype || 'audio/wav',
      });
      formData.append('file', blob, req.file.originalname || 'recording.wav');
      formData.append('model', 'saaras:v4');
      formData.append('mode', 'transcribe');
      formData.append('language_code', langParam);

      const sarvamRes = await fetch('https://api.sarvam.ai/speech-to-text', {
        method: 'POST',
        headers: {
          'api-subscription-key': sarvamKey,
        },
        body: formData,
      });

      const rawText = await sarvamRes.text();
      if (!sarvamRes.ok) {
        let detail = `Sarvam STT error (HTTP ${sarvamRes.status})`;
        try {
          const parsed = JSON.parse(rawText);
          detail = parsed?.error?.message || parsed?.message || parsed?.detail || detail;
        } catch {
          if (rawText) detail = `${detail}: ${rawText.slice(0, 200)}`;
        }
        res.status(sarvamRes.status).json({ error: detail });
        return;
      }

      const data = JSON.parse(rawText) as {
        transcript?: string;
        language_code?: string;
        request_id?: string;
      };

      res.json({
        transcript: (data.transcript ?? '').trim(),
        language_code: data.language_code ?? langParam,
        request_id: data.request_id,
      });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to reach Sarvam Speech-to-Text service.',
      });
    }
  });
});

// POST /api/sarvam/tts — JSON to Sarvam bulbul:v3
app.post('/api/sarvam/tts', async (req: Request, res: Response) => {
  const { text, language_code, speaker, pace } = req.body ?? {};
  if (typeof text !== 'string' || !text.trim()) {
    res.status(400).json({ error: 'speechText must be a non-empty string.' });
    return;
  }
  if (!isValidLang(language_code)) {
    res.status(400).json({ error: `Unsupported language_code. Choose one of: ${ALLOWED_LANGUAGES.join(', ')}` });
    return;
  }

  try {
    const result = await callSarvamTts(text.trim(), language_code, speaker, pace);
    res.json({
      audioBase64: result.audioBase64,
      request_id: result.requestId,
      mimeType: 'audio/wav',
      model: 'bulbul:v3',
      speaker: speaker && ALLOWED_SPEAKERS.has(speaker) ? speaker : LANGUAGE_META[language_code].speaker,
    });
  } catch (err) {
    const status = (err as Error & { statusCode?: number }).statusCode ?? 502;
    res.status(status).json({
      error: err instanceof Error ? err.message : 'Failed to synthesize audio via Sarvam bulbul:v3.',
    });
  }
});

// POST /api/sarvam/demo — returns curated displayText (romanized) + speechText (native script)
// and attempts real Sarvam bulbul:v3 TTS synthesis (reports real error if key missing/fails)
app.post('/api/sarvam/demo', async (req: Request, res: Response) => {
  const { languageCode } = req.body ?? {};
  if (!isValidLang(languageCode)) {
    res.status(400).json({ error: 'Unsupported languageCode.' });
    return;
  }

  const meta = LANGUAGE_META[languageCode];
  let audioBase64: string | null = null;
  let ttsError: string | null = null;
  let requestId: string | undefined;

  try {
    const tts = await callSarvamTts(meta.demoSpeechText, languageCode, meta.speaker, 1.0);
    audioBase64 = tts.audioBase64;
    requestId = tts.requestId;
  } catch (err) {
    ttsError = err instanceof Error ? err.message : 'Sarvam TTS synthesis failed.';
  }

  res.json({
    languageCode,
    languageName: meta.name,
    speaker: meta.speaker,
    query: meta.demoQuery,
    displayText: meta.demoDisplayText,
    speechText: meta.demoSpeechText,
    suggestedFollowUps: meta.demoFollowUps,
    audioBase64,
    mimeType: 'audio/wav',
    requestId,
    ttsError,
  });
});

// POST /api/voice/assistant — Gemini AI returning separate displayText (romanized) and speechText (native script)
app.post('/api/voice/assistant', async (req: Request, res: Response) => {
  const { query, languageCode, studentProfile, scholarshipsSummary } = req.body ?? {};
  if (typeof query !== 'string' || !query.trim() || query.trim().length > 1000) {
    res.status(400).json({ error: 'Please enter or speak a question (1 to 1000 characters).' });
    return;
  }
  if (!isValidLang(languageCode)) {
    res.status(400).json({ error: 'Unsupported languageCode.' });
    return;
  }

  const meta = LANGUAGE_META[languageCode];

  let ai: GoogleGenAI;
  try {
    ai = getGeminiClient();
  } catch (err) {
    res.status(503).json({
      error: err instanceof Error ? err.message : 'GEMINI_API_KEY is missing on the server.',
    });
    return;
  }

  const safeProfile = typeof studentProfile === 'object' && studentProfile !== null ? studentProfile : {};
  const safeScholarships = Array.isArray(scholarshipsSummary) ? scholarshipsSummary.slice(0, 20) : [];

  const systemInstruction = `You are Vidya Sahayak AI, a helpful Indian state scholarship advisor.
Return strictly valid JSON with two SEPARATE text fields:
1. "displayText": Written in ${meta.romanStyle}. Concise, friendly, clear prose with exact rupee amounts (e.g., Rs 65,000), scheme names, portal URLs, and eligibility verdicts. No markdown symbols (*, #) or emojis. Max 90 words.
2. "speechText": Written in PURE ${meta.nativeScript} ONLY for Sarvam AI bulbul:v3 text-to-speech playback. Spell out numbers naturally in ${meta.name} words (no ₹ symbols, no slashes, no English acronyms unless commonly spoken). Natural conversational sentences. Max 90 words.
3. "matchedSchemeIds": Array of up to 4 matching scheme IDs from the provided list.
4. "suggestedFollowUps": Array of 3 short follow-up questions in ${meta.romanStyle}.

Ground your answer in the provided student profile and scholarship catalog. If a student asks about another state, answer accurately from the catalog.`;

  const prompt = JSON.stringify({
    question: query.trim(),
    language: meta.name,
    studentProfile: safeProfile,
    scholarships: safeScholarships,
  });

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: prompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            displayText: { type: 'string' },
            speechText: { type: 'string' },
            matchedSchemeIds: { type: 'array', items: { type: 'string' } },
            suggestedFollowUps: { type: 'array', items: { type: 'string' } },
          },
          required: ['displayText', 'speechText', 'matchedSchemeIds', 'suggestedFollowUps'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'Gemini returned an empty response.' });
      return;
    }

    const parsed = JSON.parse(raw) as {
      displayText: string;
      speechText: string;
      matchedSchemeIds?: string[];
      suggestedFollowUps?: string[];
    };

    res.json({
      languageCode,
      languageName: meta.name,
      speaker: meta.speaker,
      displayText: parsed.displayText,
      speechText: parsed.speechText,
      matchedSchemeIds: Array.isArray(parsed.matchedSchemeIds) ? parsed.matchedSchemeIds : [],
      suggestedFollowUps: Array.isArray(parsed.suggestedFollowUps) ? parsed.suggestedFollowUps.slice(0, 3) : [],
    });
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Failed to generate scholarship answer.',
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, '.');
    const indexPath = fs.existsSync(path.join(distDir, 'index.html'))
      ? path.join(distDir, 'index.html')
      : path.resolve(__dirname, '../dist/index.html');
    const staticDir = path.dirname(indexPath);
    app.use(express.static(staticDir));
    app.get('*', (_req, res) => {
      res.sendFile(indexPath);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vidya Sahayak AI server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
