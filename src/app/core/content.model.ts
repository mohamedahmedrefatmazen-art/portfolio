export type Lang = 'en' | 'ar';

export interface Localized {
  en: string;
  ar: string;
}

/** Which illustration to draw on the monitor while a project has no screenshot. */
export type ScreenKind = 'plan' | 'terminal' | 'payments' | 'skills' | 'manara';

export interface Project {
  name: string;
  description: Localized;
  link: string;
  image: string;
  screen?: ScreenKind;
}

export interface ExperienceItem {
  title: Localized;
  description: Localized;
  /** Short name printed on the 3D book. */
  spine: string;
  color: string;
}

export interface SiteContent {
  email: string;
  github: string;
  linkedin: string;
  photo: string;
  resume: string;
  about: Localized;
  projects: Project[];
  experience: ExperienceItem[];
}
