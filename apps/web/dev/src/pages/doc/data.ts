export interface TocEntry {
  id: string;
  label: string;
  /** Step number, absent for sections outside the sequence */
  step?: number;
}

/** Ids of the languages that have a full guide */
export type LangId = 'ts' | 'js';

export interface Language {
  name: string;
  /** Present only when the guide exists */
  id?: LangId;
  status: 'available' | 'soon';
}

export const TOC: TocEntry[] = [
  { id: 'step-1', step: 1, label: 'Create a tenant' },
  { id: 'step-2', step: 2, label: 'Create an application' },
  { id: 'step-3', step: 3, label: 'Copy client_id and client_secret' },
  { id: 'step-4', step: 4, label: 'Configuration' },
  { id: 'step-5', step: 5, label: 'Sign-in button' },
  { id: 'step-6', step: 6, label: 'Callback page' },
  { id: 'step-7', step: 7, label: 'Routes' },
  { id: 'flow', label: 'The flow at a glance' },
  { id: 'troubleshooting', label: 'Troubleshooting' },
];

export const LANGUAGES: Language[] = [
  { name: 'React · TypeScript', id: 'ts', status: 'available' },
  { name: 'React · JavaScript', id: 'js', status: 'available' },
  { name: 'Vue', status: 'soon' },
  { name: 'Angular', status: 'soon' },
  { name: 'JavaScript', status: 'soon' },
];

/** What changes from one language to the other. Everything else on the page is shared. */
export interface LangContent {
  label: string;
  /** Extension of plain modules, e.g. idlink.ts */
  ext: 'ts' | 'js';
  /** Extension of files that contain JSX */
  jsxExt: 'tsx' | 'jsx';
}

export const LANG_CONTENT: Record<LangId, LangContent> = {
  ts: { label: 'TypeScript', ext: 'ts', jsxExt: 'tsx' },
  js: { label: 'JavaScript', ext: 'js', jsxExt: 'jsx' },
};
