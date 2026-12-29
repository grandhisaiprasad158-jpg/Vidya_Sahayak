export type SocialCategory = 'General' | 'OBC' | 'SC' | 'ST' | 'EWS' | 'Minority';

export type EducationLevel = 'Class 11-12' | 'Diploma' | 'UG' | 'PG';

export type VoiceLanguageCode =
  | 'te-IN'
  | 'hi-IN'
  | 'ta-IN'
  | 'kn-IN'
  | 'mr-IN'
  | 'bn-IN'
  | 'en-IN';

export type NavSection =
  | 'home'
  | 'discover'
  | 'calculator'
  | 'applications'
  | 'alerts'
  | 'voice'
  | 'profile';

export interface StudentProfile {
  fullName: string;
  state: string;
  category: SocialCategory;
  educationLevel: EducationLevel;
  courseName: string;
  courseYear: string;
  percentage: number;
  annualIncome: number;
  gender: 'Male' | 'Female' | 'Other';
  hostelResident: boolean;
  disability: boolean;
  institutionName: string;
  aadhaarLast4: string;
  bankAccountLast4: string;
  email: string;
  preferredLanguage: VoiceLanguageCode;
  alertsEnabled: boolean;
}

export interface PortalStep {
  stepNumber: number;
  title: string;
  detail: string;
}

export interface ScholarshipScheme {
  id: string;
  title: string;
  provider: string;
  state: string; // 'All India' for central schemes
  categoryType: 'State Welfare' | 'Merit' | 'Hostel & Living' | 'Technical' | 'Girl Child' | 'Minority';
  eligibleCategories: SocialCategory[];
  educationLevels: EducationLevel[];
  maxAnnualIncome: number;
  minPercentage: number;
  annualAmount: number;
  benefitSummary: string;
  deadline: string;
  isNewAlert: boolean;
  genderRestriction?: 'Female';
  hostelOnly?: boolean;
  portalName: string;
  portalUrl: string;
  overview: string;
  requiredDocuments: string[];
  portalSteps: PortalStep[];
}

export interface EligibilityResult {
  scheme: ScholarshipScheme;
  eligible: boolean;
  reasons: string[];
  estimatedAmount: number;
}

export interface ApplicationRecord {
  id: string;
  scholarshipId: string;
  scholarshipTitle: string;
  state: string;
  amount: number;
  status: 'draft' | 'submitted';
  referenceNumber: string;
  applicantName: string;
  category: SocialCategory;
  annualIncome: number;
  percentage: number;
  educationLevel: EducationLevel;
  courseName: string;
  institutionName: string;
  bankAccountLast4: string;
  aadhaarLast4: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
}

export interface AlertItem {
  id: string;
  schemeId: string;
  title: string;
  state: string;
  amount: number;
  deadline: string;
  summary: string;
  publishedDate: string;
  kind: 'New Scheme' | 'Deadline Soon' | 'Portal Reopened';
}

export interface VoiceLanguageOption {
  code: VoiceLanguageCode;
  name: string;
  nativeLabel: string;
  romanLabel: string;
  speaker: string;
  sampleQuestion: string;
}

export interface VoiceTurn {
  id: string;
  timestamp: string;
  languageCode: VoiceLanguageCode;
  languageName: string;
  speaker: string;
  query: string;
  displayText: string; // Tenglish / romanized text shown on screen
  speechText: string; // Pure native script sent ONLY to Sarvam bulbul:v3 TTS
  matchedSchemeIds: string[];
  suggestedFollowUps: string[];
  audioBase64?: string | null;
  ttsError?: string | null;
  source: 'demo' | 'live';
}
