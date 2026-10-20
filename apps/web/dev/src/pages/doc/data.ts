export interface TocEntry {
  id: string;
  label: string;
  /** Step number, absent for sections outside the sequence */
  step?: number;
}

export interface Language {
  name: string;
  status: 'current' | 'soon';
}

export const TOC: TocEntry[] = [
  { id: 'step-1', step: 1, label: 'Create a tenant' },
  { id: 'step-2', step: 2, label: 'Create an application' },
  { id: 'step-3', step: 3, label: 'Copy client_id and client_secret' },
  { id: 'step-4', step: 4, label: 'Configuration (idlink.ts)' },
  { id: 'step-5', step: 5, label: 'Sign-in button' },
  { id: 'step-6', step: 6, label: 'Callback page' },
  { id: 'step-7', step: 7, label: 'Routes' },
  { id: 'flow', label: 'The flow at a glance' },
  { id: 'troubleshooting', label: 'Troubleshooting' },
];

export const LANGUAGES: Language[] = [
  { name: 'React · TypeScript', status: 'current' },
  { name: 'React · JavaScript', status: 'soon' },
  { name: 'Vue', status: 'soon' },
  { name: 'Angular', status: 'soon' },
  { name: 'JavaScript', status: 'soon' },
];
