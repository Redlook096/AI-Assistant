
export interface ShortsMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  image?: string;
  timestamp?: string;
  type?: 'text' | 'image' | 'audio'; 
  sfx?: string; // New field for sound effect
  sfxSpeed?: number; // Playback rate (0.5 to 2.0)
  sfxVolume?: number; // Volume gain (0.0 to 2.0)
  sfxPitch?: number; // Detune in cents (-1200 to 1200)
  sfxTiming?: 'start' | 'after'; // 'start' (0ms) or 'after' (~700ms)
  sfxFadeIn?: number; // Duration in seconds
  sfxFadeOut?: number; // Duration in seconds
  sfxTrimStart?: number; // Start time offset in seconds
  sfxTrimEnd?: number; // End time offset in seconds
}

export interface StoryState {
  contactName: string;
  contactImage: string; // URL or base64
  messages: ShortsMessage[];
  batteryLevel: number;
  isPlaying: boolean;
  currentTime: number; // In seconds
  totalDuration: number; // In seconds
}

export enum WizardTab {
  SCRIPT = 'script',
  THEME = 'theme',
  BACKGROUND = 'background', 
  ADVANCED = 'advanced',
}

export enum ThemeType {
  IOS_LIGHT = 'ios_light',
  IOS_DARK = 'ios_dark',
  WHATSAPP_LIGHT = 'whatsapp_light',
  WHATSAPP_DARK = 'whatsapp_dark',
}

export enum GeneratorType {
  TEXT_STORY = 'text_story',
  WOULD_YOU_RATHER = 'would_you_rather',
}

export interface WYRState {
  optionA: string;
  optionB: string;
  percentageA: number;
  colorA: string;
  colorB: string;
}

export interface ShortsAppState {
  activeWizardTab: WizardTab;
  selectedTheme: ThemeType;
  backgroundColor: string; // Hex code
  backgroundType: 'color' | 'image' | 'video';
  backgroundUrl?: string; // URL for image or video
  chatScale: number; // 0.5 to 1.5
  clockTime: string; // e.g. "10:41 AM"
  notificationCount: number;
  story: StoryState;
  wyr: WYRState;
}
