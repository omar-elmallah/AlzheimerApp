export type Tab = 'HOME' | 'MEDS' | 'SOS' | 'LOCATION' | 'PROFILE' | 'JOURNAL' | 'CHAT' | 'REMINDERS' | 'HEALTH' | 'EXERCISES';

export type Language = 'en' | 'ar';

export interface AlertState {
  message: string;
  type: 'success' | 'error';
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
}

export interface MedicalInfo {
  bloodType?: string;
  allergies?: string;
  conditions?: string;
}

export interface SmartwatchSyncOptions {
  steps: boolean;
  heartRate: boolean;
  sleep: boolean;
}

export interface SmartwatchSettings {
  deviceName: string;
  connectionStatus: 'Connected' | 'Disconnected' | 'Connecting';
  syncOptions: SmartwatchSyncOptions;
  autoSync: boolean;
}

export interface User {
  uid: string;
  email: string | null;
  password?: string;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  age?: number;
  healthStatus?: string;
  emergencyContacts?: EmergencyContact[];
  medicalInfo?: MedicalInfo;
  smartwatchSettings?: SmartwatchSettings;
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  times: string[]; // Array of "HH:mm"
  enabled: boolean;
}

export interface MedicationLog {
  id: string; // unique log entry id
  medicationId: string;
  medicationName: string;
  dosage: string;
  scheduledTime: string; // "HH:mm"
  date: string; // "YYYY-MM-DD"
  status: 'taken' | 'missed' | 'skipped' | 'snoozed';
  loggedAt: string; // ISO string of when it was logged
}

export type Mood = 'happy' | 'calm' | 'anxious' | 'sad';

export interface MoodLog {
    id: string;
    mood: Mood;
    date: string; // YYYY-MM-DD
}

export interface JournalEntry {
    id: string;
    text: string;
    date: string; // ISO string
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: string;
}

export interface SocialReminder {
  id: string;
  type: 'visit' | 'birthday' | 'event';
  title: string;
  personName: string;
  date: string; // ISO String for date and time
  imageUrl: string;
  status: 'pending' | 'acknowledged';
  interactionCount: number;
}

export interface DailyHealthSummary {
  date: string; // YYYY-MM-DD
  steps: number;
  sleepHours: number;
  avgHeartRate: number;
}

export interface EncouragementMessage {
  id: string;
  text: string;
  isDefault?: boolean;
}

export interface ImportantPlace {
  id: string;
  name: string;
  address: string; // User-defined address/description
  latitude: number;
  longitude: number;
  isSafeZone: boolean;
  safeZoneRadius: number; // in meters
}

export interface CognitiveExerciseLog {
  id: string;
  date: string; // YYYY-MM-DD
  gameType: 'Memory' | 'MathQuiz';
  score: number;
  durationSeconds: number;
}